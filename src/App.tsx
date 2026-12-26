import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import type { ChangeEvent } from 'react';
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
import { storiesReducer } from './stories-reducer';
import type { Search, Story } from './types';
import { useStorageState } from './use-storage-state';

type StoriesResponse = {
  hits: Story[];
  page: number;
  nbPages: number;
};

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

function getUrl(search: Search) {
  return `${API_ENDPOINT}${encodeURIComponent(search.term)}&page=${search.page}`;
}

function getSumComments(stories: Story[]) {
  return stories.reduce((sum, story) => sum + story.num_comments, 0);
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

  const handleRemoveStory = useCallback((item: Story) => {
    dispatchStories({
      type: 'REMOVE_STORY',
      payload: item,
    });
  }, []);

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

  const sumComments = useMemo(
    () => getSumComments(stories.data),
    [stories.data]
  );

  return (
    <div>
      <h1>My Hacker Stories with {sumComments} comments</h1>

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

export default App;
