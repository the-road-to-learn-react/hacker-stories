import { useState } from 'react';

import type { Story } from './types';
import XMark from './x-mark.svg?react';

type SortKey = 'NONE' | 'TITLE' | 'AUTHOR' | 'COMMENT' | 'POINT';

type Sort = {
  sortKey: SortKey;
  isReverse: boolean;
};

const SORTS: Record<SortKey, (list: Story[]) => Story[]> = {
  NONE: (list) => list,
  TITLE: (list) =>
    list.toSorted((a, b) => a.title.localeCompare(b.title)),
  AUTHOR: (list) =>
    list.toSorted((a, b) => a.author.localeCompare(b.author)),
  COMMENT: (list) =>
    list.toSorted((a, b) => b.num_comments - a.num_comments),
  POINT: (list) => list.toSorted((a, b) => b.points - a.points),
};

type ListProps = {
  list: Story[];
  onRemoveItem: (item: Story) => void;
};

function List({ list, onRemoveItem }: ListProps) {
  const [sort, setSort] = useState<Sort>({
    sortKey: 'NONE',
    isReverse: false,
  });

  const handleSort = (sortKey: SortKey) => {
    const isReverse = sort.sortKey === sortKey && !sort.isReverse;

    setSort({ sortKey, isReverse });
  };

  const sortFunction = SORTS[sort.sortKey];
  const sortedList = sort.isReverse
    ? sortFunction(list).toReversed()
    : sortFunction(list);

  return (
    <ul className="list">
      <li className="item">
        <span>
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('TITLE')}
          >
            Title
          </button>
        </span>
        <span>
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('AUTHOR')}
          >
            Author
          </button>
        </span>
        <span>
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('COMMENT')}
          >
            Comments
          </button>
        </span>
        <span>
          <button
            type="button"
            className="button button_small"
            onClick={() => handleSort('POINT')}
          >
            Points
          </button>
        </span>
        <span>Actions</span>
      </li>

      {sortedList.map((item) => (
        <Item
          key={item.objectID}
          item={item}
          onRemoveItem={onRemoveItem}
        />
      ))}
    </ul>
  );
}

type ItemProps = {
  item: Story;
  onRemoveItem: (item: Story) => void;
};

function Item({ item, onRemoveItem }: ItemProps) {
  return (
    <li className="item">
      <span>
        <a href={item.url}>{item.title}</a>
      </span>
      <span>{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
        <button
          type="button"
          className="button button_small"
          aria-label="Dismiss"
          onClick={() => onRemoveItem(item)}
        >
          <XMark width="18" height="18" />
        </button>
      </span>
    </li>
  );
}

export { List };
