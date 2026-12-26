import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SearchForm } from './search-form';

describe('SearchForm', () => {
  it('renders the focused input field with its value', () => {
    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={vi.fn()}
        searchAction={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Search:')).toHaveValue('React');
    expect(screen.getByLabelText('Search:')).toHaveFocus();
  });

  it('calls onSearchInput when the user types', async () => {
    const user = userEvent.setup();
    const handleSearchInput = vi.fn();

    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={handleSearchInput}
        searchAction={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText('Search:'), 'x');

    expect(handleSearchInput).toHaveBeenCalledTimes(1);
  });

  it('calls searchAction with the form data', async () => {
    const user = userEvent.setup();
    const searchAction = vi.fn();

    render(
      <SearchForm
        searchTerm="React"
        onSearchInput={vi.fn()}
        searchAction={searchAction}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Submit' }));

    const formData = searchAction.mock.calls[0][0];
    expect(formData.get('search')).toBe('React');
  });

  it('disables the button without a search term', () => {
    render(
      <SearchForm
        searchTerm=""
        onSearchInput={vi.fn()}
        searchAction={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Submit' })
    ).toBeDisabled();
  });
});
