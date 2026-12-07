/**
 * @jest-environment jsdom
 */
import { recordNavigation } from './navigationStack';
import {
  clearNavigationState,
  readRawNavigationState,
  subscribeNavigationState,
  updateNavigationState,
} from './navigationStore';

describe('navigationStore', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('persists updates, notifies subscribers, and clears state', () => {
    const listener = jest.fn();
    const unsubscribe = subscribeNavigationState(listener);

    updateNavigationState((state) => recordNavigation(state, { href: '/items', key: 'k1' }, 1000));
    expect(readRawNavigationState()).toContain('/items');
    expect(listener).toHaveBeenCalledTimes(1);

    clearNavigationState();
    expect(readRawNavigationState()).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
  });
});
