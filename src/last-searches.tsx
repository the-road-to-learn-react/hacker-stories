import type { Search } from './types';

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
          className="mr-1 mb-1 cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}

export { LastSearches };
