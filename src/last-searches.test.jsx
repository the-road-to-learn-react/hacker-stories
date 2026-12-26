import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { LastSearches } from './last-searches';

describe('LastSearches', () => {
  it('calls onLastSearch with the term of the button', async () => {
    const user = userEvent.setup();
    const handleLastSearch = vi.fn();

    render(
      <LastSearches
        lastSearches={[
          { term: 'React', page: 0 },
          { term: 'Redux', page: 0 },
        ]}
        onLastSearch={handleLastSearch}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Redux' }));

    expect(handleLastSearch).toHaveBeenCalledWith('Redux');
  });
});
