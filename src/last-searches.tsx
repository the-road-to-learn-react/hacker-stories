import styles from './App.module.css';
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
          className={`${styles.button} ${styles.button_small}`}
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}

export { LastSearches };
