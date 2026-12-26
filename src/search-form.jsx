import { InputWithLabel } from './input-with-label';

function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
    <form className="form" action={searchAction}>
      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
        onInputChange={onSearchInput}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      <button
        type="submit"
        className="button button_large"
        disabled={!searchTerm}
      >
        Submit
      </button>
    </form>
  );
}

export { SearchForm };
