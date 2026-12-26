import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { List } from './list';

const stories = [
  {
    objectID: '1',
    title: 'React',
    url: 'https://react.dev/',
    author: 'Jordan Walke',
    num_comments: 3,
    points: 4,
  },
  {
    objectID: '2',
    title: 'Redux',
    url: 'https://redux.js.org/',
    author: 'Dan Abramov, Andrew Clark',
    num_comments: 2,
    points: 5,
  },
];

const getTitles = () =>
  screen.getAllByRole('link').map((link) => link.textContent);

describe('List', () => {
  it('matches the snapshot', () => {
    const { container } = render(
      <List list={stories} onRemoveItem={vi.fn()} />
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders all properties of a story', () => {
    render(<List list={[stories[0]]} onRemoveItem={vi.fn()} />);

    expect(
      screen.getByRole('link', { name: 'React' })
    ).toHaveAttribute('href', 'https://react.dev/');
    expect(screen.getByText('Jordan Walke')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('calls onRemoveItem with the dismissed story', async () => {
    const user = userEvent.setup();
    const handleRemoveItem = vi.fn();

    render(<List list={stories} onRemoveItem={handleRemoveItem} />);

    const buttons = screen.getAllByRole('button', {
      name: 'Dismiss',
    });
    await user.click(buttons[1]);

    expect(handleRemoveItem).toHaveBeenCalledTimes(1);
    expect(handleRemoveItem).toHaveBeenCalledWith(stories[1]);
  });

  it.each([
    ['Title', ['React', 'Redux']],
    ['Author', ['Redux', 'React']],
    ['Comments', ['React', 'Redux']],
    ['Points', ['Redux', 'React']],
  ])('sorts by %s and reverses the order', async (name, titles) => {
    const user = userEvent.setup();
    render(<List list={stories} onRemoveItem={vi.fn()} />);

    await user.click(screen.getByRole('button', { name }));
    expect(getTitles()).toEqual(titles);

    await user.click(screen.getByRole('button', { name }));
    expect(getTitles()).toEqual(titles.toReversed());
  });
});
