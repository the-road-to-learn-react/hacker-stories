import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import axios from 'axios';

type Story = {
  objectID: string;
  title: string;
  url?: string;
  author: string;
  num_comments: number;
  points: number;
};

type StoriesState = {
  data: Story[];
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
};

type StoriesAction =
  | { type: 'STORIES_FETCH_INIT' }
  | {
      type: 'STORIES_FETCH_SUCCESS';
      payload: { list: Story[]; page: number; hasMore: boolean };
    }
  | { type: 'STORIES_FETCH_FAILURE' }
  | { type: 'REMOVE_STORY'; payload: Story };

function storiesReducer(
  state: StoriesState,
  action: StoriesAction
): StoriesState {
  switch (action.type) {
    case 'STORIES_FETCH_INIT':
      return {
        ...state,
        isLoading: true,
        isError: false,
        hasMore: false,
      };
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
        data:
          action.payload.page === 0
            ? action.payload.list
            : state.data.concat(action.payload.list),
        hasMore: action.payload.hasMore,
      };
    case 'STORIES_FETCH_FAILURE':
      return {
        ...state,
        isLoading: false,
        isError: true,
      };
    case 'REMOVE_STORY':
      return {
        ...state,
        data: state.data.filter(
          (story) => action.payload.objectID !== story.objectID
        ),
      };
  }
}

function useStorageState(key: string, initialState: string) {
  const [value, setValue] = useState(
    localStorage.getItem(key) ?? initialState
  );

  useEffect(() => {
    localStorage.setItem(key, value);
  }, [value, key]);

  return [value, setValue] as const;
}

type StoriesResponse = {
  hits: Story[];
  page: number;
  nbPages: number;
};

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

type Search = {
  term: string;
  page: number;
};

function getUrl(search: Search) {
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}&page=${search.page}`;
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [searches, setSearches] = useState([
    { term: searchTerm, page: 0 },
  ]);
  const search = searches[searches.length - 1];
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);

  const [stories, dispatchStories] = useReducer(storiesReducer, {
    data: [],
    hasMore: false,
    isLoading: false,
    isError: false,
  });

  const handleFetchStories = useCallback(async () => {
    if (!search.term) return;

    dispatchStories({ type: 'STORIES_FETCH_INIT' });

    try {
      const result = await axios.get<StoriesResponse>(getUrl(search));

      dispatchStories({
        type: 'STORIES_FETCH_SUCCESS',
        payload: {
          list: result.data.hits,
          page: result.data.page,
          hasMore: result.data.page + 1 < result.data.nbPages,
        },
      });
    } catch (error) {
      console.error(error);
      dispatchStories({ type: 'STORIES_FETCH_FAILURE' });
    }
  }, [search]);

  useEffect(() => {
    handleFetchStories();
  }, [handleFetchStories]);

  const handleRemoveStory = (item: Story) => {
    dispatchStories({
      type: 'REMOVE_STORY',
      payload: item,
    });
  };

  const handleSearchInput = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTerm(event.target.value);
  };

  const handleSearch = (term: string, page: number) => {
    setSearches(
      searches
        .filter((entry) => entry.term !== term)
        .concat({ term, page })
    );
  };

  const searchAction = (formData: FormData) => {
    handleSearch(formData.get('search') as string, 0);
  };

  const handleLastSearch = (term: string) => {
    setSearchTerm(term);

    handleSearch(term, 0);
  };

  const handleMore = () => {
    handleSearch(search.term, search.page + 1);
  };

  return (
    <div>
      <h1>My Hacker Stories</h1>

      <SearchForm
        searchTerm={searchTerm}
        onSearchInput={handleSearchInput}
        searchAction={searchAction}
      />

      <LastSearches
        lastSearches={lastSearches}
        onLastSearch={handleLastSearch}
      />

      <hr />

      {stories.isError && <p>Something went wrong ...</p>}

      <List list={stories.data} onRemoveItem={handleRemoveStory} />

      {stories.isLoading && <p>Loading ...</p>}

      {stories.hasMore && (
        <button type="button" onClick={handleMore}>
          More
        </button>
      )}
    </div>
  );
}

type SearchFormProps = {
  searchTerm: string;
  onSearchInput: (event: ChangeEvent<HTMLInputElement>) => void;
  searchAction: (formData: FormData) => void;
};

function SearchForm({
  searchTerm,
  onSearchInput,
  searchAction,
}: SearchFormProps) {
  return (
    <form action={searchAction}>
      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
        onInputChange={onSearchInput}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      <button type="submit" disabled={!searchTerm}>
        Submit
      </button>
    </form>
  );
}

type InputWithLabelProps = {
  id: string;
  value: string;
  type?: string;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  isFocused?: boolean;
  children: ReactNode;
};

function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
  isFocused,
  children,
}: InputWithLabelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  return (
    <>
      <label htmlFor={id}>{children}</label>
      &nbsp;
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}

type LastSearchesProps = {
  lastSearches: Search[];
  onLastSearch: (term: string) => void;
};

function LastSearches({
  lastSearches,
  onLastSearch,
}: LastSearchesProps) {
  return (
    <>
      {lastSearches.map((search) => (
        <button
          key={search.term}
          type="button"
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}

type SortKey = 'NONE' | 'TITLE' | 'AUTHOR' | 'COMMENT' | 'POINT';

type Sort = {
  sortKey: SortKey;
  isReverse: boolean;
};

const SORTS: Record<SortKey, (list: Story[]) => Story[]> = {
  NONE: (list) => list,
  TITLE: (list) =>
    list.toSorted((a, b) => a.title.localeCompare(b.title)),
  AUTHOR: (list) =>
    list.toSorted((a, b) => a.author.localeCompare(b.author)),
  COMMENT: (list) =>
    list.toSorted((a, b) => b.num_comments - a.num_comments),
  POINT: (list) => list.toSorted((a, b) => b.points - a.points),
};

type ListProps = {
  list: Story[];
  onRemoveItem: (item: Story) => void;
};

function List({ list, onRemoveItem }: ListProps) {
  const [sort, setSort] = useState<Sort>({
    sortKey: 'NONE',
    isReverse: false,
  });

  const handleSort = (sortKey: SortKey) => {
    const isReverse = sort.sortKey === sortKey && !sort.isReverse;

    setSort({ sortKey, isReverse });
  };

  const sortFunction = SORTS[sort.sortKey];
  const sortedList = sort.isReverse
    ? sortFunction(list).toReversed()
    : sortFunction(list);

  return (
    <ul>
      <li>
        <span>
          <button type="button" onClick={() => handleSort('TITLE')}>
            Title
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('AUTHOR')}>
            Author
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('COMMENT')}>
            Comments
          </button>
        </span>
        <span>
          <button type="button" onClick={() => handleSort('POINT')}>
            Points
          </button>
        </span>
        <span>Actions</span>
      </li>

      {sortedList.map((item) => (
        <Item
          key={item.objectID}
          item={item}
          onRemoveItem={onRemoveItem}
        />
      ))}
    </ul>
  );
}

type ItemProps = {
  item: Story;
  onRemoveItem: (item: Story) => void;
};

function Item({ item, onRemoveItem }: ItemProps) {
  return (
    <li>
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
        <button type="button" onClick={() => onRemoveItem(item)}>
          Dismiss
        </button>
      </span>
    </li>
  );
}

export default App;
