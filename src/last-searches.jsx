function LastSearches({ lastSearches, onLastSearch }) {
  return (
    <>
      {lastSearches.map((search) => (
        <button
          key={search.term}
          type="button"
          className="button button_small"
          onClick={() => onLastSearch(search.term)}
        >
          {search.term}
        </button>
      ))}
    </>
  );
}

export { LastSearches };
