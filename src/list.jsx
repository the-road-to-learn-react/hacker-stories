import { useState } from 'react';

const SORTS = {
  NONE: (list) => list,
  TITLE: (list) =>
    list.toSorted((a, b) => a.title.localeCompare(b.title)),
  AUTHOR: (list) =>
    list.toSorted((a, b) => a.author.localeCompare(b.author)),
  COMMENT: (list) =>
    list.toSorted((a, b) => b.num_comments - a.num_comments),
  POINT: (list) => list.toSorted((a, b) => b.points - a.points),
};

function List({ list, onRemoveItem }) {
  const [sort, setSort] = useState({
    sortKey: 'NONE',
    isReverse: false,
  });

  const handleSort = (sortKey) => {
    const isReverse = sort.sortKey === sortKey && !sort.isReverse;

    setSort({ sortKey, isReverse });
  };

  const sortFunction = SORTS[sort.sortKey];
  const sortedList = sort.isReverse
    ? sortFunction(list).toReversed()
    : sortFunction(list);

  return (
    <ul>
      <li className="grid grid-cols-4 items-center gap-2 py-1 sm:grid-cols-[4fr_3fr_80px_80px_80px]">
        <span className="col-span-full sm:col-auto">
          <button
            type="button"
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
            onClick={() => handleSort('TITLE')}
          >
            Title
          </button>
        </span>
        <span>
          <button
            type="button"
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
            onClick={() => handleSort('AUTHOR')}
          >
            Author
          </button>
        </span>
        <span>
          <button
            type="button"
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
            onClick={() => handleSort('COMMENT')}
          >
            Comments
          </button>
        </span>
        <span>
          <button
            type="button"
            className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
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

function Item({ item, onRemoveItem }) {
  return (
    <li className="grid grid-cols-4 items-center gap-2 py-1 sm:grid-cols-[4fr_3fr_80px_80px_80px]">
      <span className="col-span-full truncate sm:col-auto">
        <a
          className="underline focus-visible:-outline-offset-2"
          href={item.url}
        >
          {item.title}
        </a>
      </span>
      <span className="truncate">{item.author}</span>
      <span>{item.num_comments}</span>
      <span>{item.points}</span>
      <span>
        <button
          type="button"
          className="cursor-pointer border px-1 text-xs hover:bg-black hover:text-white"
          onClick={() => onRemoveItem(item)}
        >
          Dismiss
        </button>
      </span>
    </li>
  );
}

export { List };
