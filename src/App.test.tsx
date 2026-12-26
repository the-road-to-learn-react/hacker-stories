import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axios from 'axios';
import { describe, expect, it, vi } from 'vitest';

import App from './App';
import type { Story } from './types';

vi.mock('axios');

const storyOne = {
  objectID: '1',
  title: 'React',
  url: 'https://react.dev/',
  author: 'Jordan Walke',
  num_comments: 3,
  points: 4,
};

const storyTwo = {
  objectID: '2',
  title: 'Redux',
  url: 'https://redux.js.org/',
  author: 'Dan Abramov, Andrew Clark',
  num_comments: 2,
  points: 5,
};

const mockPage = (hits: Story[], page: number, nbPages: number) => {
  vi.mocked(axios.get).mockResolvedValueOnce({
    data: { hits, page, nbPages },
  });
};

const API_ENDPOINT =
  'https://hn.algolia.com/api/v1/search?tags=story&query=';

const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
};

describe('App', () => {
  it('fetches stories and renders them', async () => {
    mockPage([storyOne, storyTwo], 0, 1);

    renderApp();

    expect(
      screen.getByRole('heading', { name: 'My Hacker Stories' })
    ).toBeInTheDocument();
    expect(screen.getByText('Loading ...')).toBeInTheDocument();

    expect(await screen.findByText('React')).toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
    expect(screen.queryByText('Loading ...')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Something went wrong ...')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'More' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith(
      `${API_ENDPOINT}React&page=0`
    );
  });

  it('shows an error message when the request fails', async () => {
    vi.mocked(axios.get).mockRejectedValueOnce(
      new Error('Network Error')
    );

    renderApp();

    expect(
      await screen.findByText('Something went wrong ...')
    ).toBeInTheDocument();
    expect(screen.queryByText('Loading ...')).not.toBeInTheDocument();
  });

  it('removes a story', async () => {
    const user = userEvent.setup();
    mockPage([storyOne, storyTwo], 0, 1);

    renderApp();

    const buttons = await screen.findAllByRole('button', {
      name: 'Dismiss',
    });
    await user.click(buttons[0]);

    expect(screen.queryByText('React')).not.toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
  });

  it('searches with Submit and remembers the last search', async () => {
    const user = userEvent.setup();
    mockPage([storyOne], 0, 1);
    mockPage([storyTwo], 0, 1);
    mockPage([storyOne], 0, 1);

    renderApp();
    await screen.findByRole('link', { name: 'React' });

    const input = screen.getByLabelText('Search:');
    await user.clear(input);
    await user.type(input, 'C#');
    expect(axios.get).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      await screen.findByRole('link', { name: 'Redux' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'React' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}C%23&page=0`
    );
    expect(localStorage.getItem('search')).toBe('C#');

    await user.click(screen.getByRole('button', { name: 'React' }));

    expect(
      await screen.findByRole('link', { name: 'React' })
    ).toBeInTheDocument();
    expect(input).toHaveValue('React');
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}React&page=0`
    );
  });

  it('submits the same term again', async () => {
    const user = userEvent.setup();
    mockPage([storyOne], 0, 1);
    mockPage([storyTwo], 0, 1);

    renderApp();
    await screen.findByText('React');

    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByText('Redux')).toBeInTheDocument();
  });

  it('remembers only the last five searches', async () => {
    const user = userEvent.setup();
    vi.mocked(axios.get).mockResolvedValue({
      data: { hits: [], page: 0, nbPages: 0 },
    });

    renderApp();

    const input = screen.getByLabelText('Search:');
    for (const term of ['A', 'B', 'C', 'D', 'E', 'F']) {
      await user.clear(input);
      await user.type(input, `${term}{Enter}`);
    }

    expect(
      screen.getByRole('button', { name: 'A' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'E' })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'React' })
    ).not.toBeInTheDocument();
  });

  it('leaves one button for a term searched twice', async () => {
    const user = userEvent.setup();
    mockPage([], 0, 0);

    renderApp();

    const input = screen.getByLabelText('Search:');
    for (const term of ['Redux', 'Redux', 'CSS']) {
      mockPage([], 0, 0);
      await user.clear(input);
      await user.type(input, `${term}{Enter}`);
    }

    expect(
      screen.getAllByRole('button', { name: 'Redux' })
    ).toHaveLength(1);
  });

  it('adds the next page with More', async () => {
    const user = userEvent.setup();
    mockPage([storyOne], 0, 2);
    mockPage([storyTwo], 1, 2);

    renderApp();

    await user.click(
      await screen.findByRole('button', { name: 'More' })
    );

    expect(await screen.findByText('Redux')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'More' })
    ).not.toBeInTheDocument();
    expect(axios.get).toHaveBeenLastCalledWith(
      `${API_ENDPOINT}React&page=1`
    );
  });

  it('starts with the search term of the last visit', () => {
    localStorage.setItem('search', 'Redux');
    mockPage([storyTwo], 0, 1);

    renderApp();

    expect(screen.getByLabelText('Search:')).toHaveValue('Redux');
    expect(axios.get).toHaveBeenCalledWith(
      `${API_ENDPOINT}Redux&page=0`
    );
  });
});
