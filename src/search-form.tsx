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
    <form
      className="mb-5 flex flex-wrap items-baseline gap-2"
      action={searchAction}
    >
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
        className="cursor-pointer border p-2 hover:bg-black hover:text-white disabled:pointer-events-none disabled:opacity-50"
        disabled={!searchTerm}
      >
        Submit
      </button>
    </form>
  );
}

export { SearchForm };
