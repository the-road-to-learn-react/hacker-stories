import type { Story } from './types';

type StoriesState = {
  data: Story[];
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
};

export type StoriesAction =
  | { type: 'STORIES_FETCH_INIT' }
  | {
      type: 'STORIES_FETCH_SUCCESS';
      payload: { list: Story[]; page: number; hasMore: boolean };
    }
  | { type: 'STORIES_FETCH_FAILURE' }
  | { type: 'REMOVE_STORY'; payload: Story };

function storiesReducer(
  state: StoriesState,
  action: StoriesAction
): StoriesState {
  switch (action.type) {
    case 'STORIES_FETCH_INIT':
      return {
        ...state,
        isLoading: true,
        isError: false,
        hasMore: false,
      };
    case 'STORIES_FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        isError: false,
        data:
          action.payload.page === 0
            ? action.payload.list
            : state.data.concat(action.payload.list),
        hasMore: action.payload.hasMore,
      };
    case 'STORIES_FETCH_FAILURE':
      return {
        ...state,
        isLoading: false,
        isError: true,
      };
    case 'REMOVE_STORY':
      return {
        ...state,
        data: state.data.filter(
          (story) => action.payload.objectID !== story.objectID
        ),
      };
  }
}

export { storiesReducer };
