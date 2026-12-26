import type { ChangeEvent } from 'react';

import { InputWithLabel } from './input-with-label';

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

export { SearchForm };
