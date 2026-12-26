import { useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import axios from 'axios';

import { LastSearches } from './last-searches';
import { List } from './list';
import { SearchForm } from './search-form';
import type { Story } from './types';
import { useStorageState } from './use-storage-state';

type StoriesResponse = {
  hits: Story[];
  page: number;
  nbPages: number;
};

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

function getUrl(term: string, page: number) {
  return `${API_ENDPOINT}${encodeURIComponent(term)}&page=${page}`;
}

async function getStories(term: string, page: number) {
  const result = await axios.get<StoriesResponse>(getUrl(term, page));
  return result.data;
}

function App() {
  const [searchTerm, setSearchTerm] = useStorageState(
    'search',
    'React'
  );

  const [searches, setSearches] = useState([{ term: searchTerm }]);
  const search = searches[searches.length - 1];
  const lastSearches = searches
    .filter((entry) => entry.term)
    .slice(-6, -1);

  const queryClient = useQueryClient();

  const stories = useInfiniteQuery({
    queryKey: ['stories', search.term],
    queryFn: ({ pageParam }) => getStories(search.term, pageParam),
    initialPageParam: 0,
    getNextPageParam: ({ page, nbPages }) =>
      page + 1 < nbPages ? page + 1 : undefined,
    enabled: search.term !== '',
  });

  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const list = (stories.data?.pages ?? [])
    .flatMap((page) => page.hits)
    .filter((story) => !dismissedIds.includes(story.objectID));

  const handleRemoveStory = (item: Story) => {
    setDismissedIds([...dismissedIds, item.objectID]);
  };

  const handleSearchInput = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setSearchTerm(event.target.value);
  };

  const handleSearch = (term: string) => {
    setDismissedIds([]);
    queryClient.invalidateQueries({ queryKey: ['stories', term] });
    setSearches(
      searches.filter((entry) => entry.term !== term).concat({ term })
    );
  };

  const searchAction = (formData: FormData) => {
    handleSearch(formData.get('search') as string);
  };

  const handleLastSearch = (term: string) => {
    setSearchTerm(term);

    handleSearch(term);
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

      {stories.isPaused && <p>You are offline.</p>}

      <List list={list} onRemoveItem={handleRemoveStory} />

      {stories.isFetching && <p>Loading ...</p>}

      {stories.hasNextPage && !stories.isFetching && (
        <button type="button" onClick={() => stories.fetchNextPage()}>
          More
        </button>
      )}
    </div>
  );
}

export default App;
