import { describe, expect, it } from 'vitest';

import { storiesReducer } from './stories-reducer';
import type { StoriesAction } from './stories-reducer';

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

const state = {
  data: [storyOne],
  hasMore: true,
  isLoading: false,
  isError: false,
};

describe('storiesReducer', () => {
  it('removes a story', () => {
    const action: StoriesAction = {
      type: 'REMOVE_STORY',
      payload: storyOne,
    };

    const newState = storiesReducer(
      { ...state, data: [storyOne, storyTwo] },
      action
    );

    expect(newState).toEqual({ ...state, data: [storyTwo] });
  });

  it('starts to load and forgets the last error', () => {
    const action: StoriesAction = { type: 'STORIES_FETCH_INIT' };

    const newState = storiesReducer(
      { ...state, isError: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne],
      hasMore: false,
      isLoading: true,
      isError: false,
    });
  });

  it('replaces the stories with the first page', () => {
    const action: StoriesAction = {
      type: 'STORIES_FETCH_SUCCESS',
      payload: { list: [storyTwo], page: 0, hasMore: false },
    };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyTwo],
      hasMore: false,
      isLoading: false,
      isError: false,
    });
  });

  it('adds the next page to the stories', () => {
    const action: StoriesAction = {
      type: 'STORIES_FETCH_SUCCESS',
      payload: { list: [storyTwo], page: 1, hasMore: true },
    };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne, storyTwo],
      hasMore: true,
      isLoading: false,
      isError: false,
    });
  });

  it('keeps the stories when a request fails', () => {
    const action: StoriesAction = { type: 'STORIES_FETCH_FAILURE' };

    const newState = storiesReducer(
      { ...state, isLoading: true },
      action
    );

    expect(newState).toEqual({
      data: [storyOne],
      hasMore: true,
      isLoading: false,
      isError: true,
    });
  });
});
