/**
 * @jest-environment jsdom
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import useColumnPreferences from './useColumnPreferences';
import useDismissible from './useDismissible';
import useHydrated from './useHydrated';
import usePersistedPageSize from './usePersistedPageSize';
import usePersistedPreference from './usePersistedPreference';
import useRowSelection from './useRowSelection';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function renderHook<T>(useHook: () => T) {
  const container = document.createElement('div');
  const root = createRoot(container);
  let result!: T;

  function Probe() {
    result = useHook();
    return null;
  }

  return {
    mount: () => act(async () => root.render(React.createElement(Probe))),
    unmount: () => act(async () => root.unmount()),
    current: () => result,
  };
}

describe('storage and state hooks', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('useHydrated resolves to true on client', async () => {
    const view = renderHook(() => useHydrated());
    await view.mount();
    expect(view.current()).toBe(true);
    await view.unmount();
  });

  it('useDismissible persists dismiss and restore actions', async () => {
    const view = renderHook(() => useDismissible('banner-key'));
    await view.mount();
    expect(view.current()[0]).toBe(false);

    act(() => view.current()[1]());
    expect(view.current()[0]).toBe(true);

    act(() => view.current()[2]());
    expect(view.current()[0]).toBe(false);
    await view.unmount();
  });

  it('usePersistedPageSize validates against allowed values', async () => {
    const view = renderHook(() => usePersistedPageSize('page-size', 25, [10, 25, 50]));
    await view.mount();
    expect(view.current().pageSize).toBe(25);

    act(() => view.current().savePageSize(50));
    expect(view.current().pageSize).toBe(50);

    act(() => view.current().savePageSize(999));
    expect(view.current().pageSize).toBe(50);
    await view.unmount();
  });

  it('usePersistedPreference parses and persists typed values', async () => {
    const view = renderHook(() =>
      usePersistedPreference<number>('zoom', 100, (raw) => {
        const parsed = Number(raw);
        return Number.isFinite(parsed) ? parsed : null;
      }),
    );
    await view.mount();
    expect(view.current()[0]).toBe(100);

    act(() => view.current()[1](125));
    expect(view.current()[0]).toBe(125);
    await view.unmount();
  });

  it('useRowSelection enforces max cap and supports toggle/selectMany/clear', async () => {
    const view = renderHook(() => useRowSelection(2));
    await view.mount();

    act(() => view.current().selectMany(['a', 'b', 'c']));
    expect(view.current().pks).toEqual(['a', 'b']);
    expect(view.current().isFull).toBe(true);

    act(() => view.current().toggle('a'));
    expect(view.current().has('a')).toBe(false);
    expect(view.current().count).toBe(1);

    act(() => view.current().clear());
    expect(view.current().count).toBe(0);
    await view.unmount();
  });

  it('useColumnPreferences toggles, moves, and resets columns', async () => {
    const columns = ['id', 'name', 'status'] as const;
    const rules = {
      fixed: new Set<'id' | 'name' | 'status'>(['id']),
      alwaysVisible: new Set<'id' | 'name' | 'status'>(),
      defaultHidden: new Set<'id' | 'name' | 'status'>(),
    };
    const view = renderHook(() => useColumnPreferences('tbl-cols', columns, rules));
    await view.mount();

    expect(view.current().isCustomized).toBe(false);
    act(() => view.current().toggle('status'));
    expect(view.current().isCustomized).toBe(true);
    expect(view.current().visible).toEqual(['id', 'name']);

    act(() => view.current().move('status', -1));
    expect(view.current().configurable.map((c) => c.id)).toEqual(['status', 'name']);

    act(() => view.current().reset());
    expect(view.current().isCustomized).toBe(false);
    await view.unmount();
  });
});
