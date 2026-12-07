/**
 * @jest-environment jsdom
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import { AUTOSAVE_DEBOUNCE_MS, useAutosave } from './useAutosave';

type Api = ReturnType<typeof useAutosave<string>>;

function mount(onSave: (value: string) => Promise<boolean>) {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement('div');
  const root = createRoot(container);
  let api!: Api;

  function Probe() {
    api = useAutosave<string>(onSave);
    return null;
  }

  return {
    render: () => act(async () => root.render(React.createElement(Probe))),
    unmount: () => act(async () => root.unmount()),
    api: () => api,
  };
}

describe('useAutosave', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('saves once after debounce with the latest scheduled value', async () => {
    const onSave = jest.fn().mockResolvedValue(true);
    const view = mount(onSave);
    await view.render();

    act(() => {
      view.api().scheduleSave('a');
      view.api().scheduleSave('ab');
    });
    expect(onSave).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(AUTOSAVE_DEBOUNCE_MS + 50);
    });

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith('ab');
    expect(view.api().status).toBe('saved');

    await view.unmount();
  });

  it('flushes pending value on unmount and avoids double save', async () => {
    const onSave = jest.fn().mockResolvedValue(true);
    const view = mount(onSave);
    await view.render();

    act(() => {
      view.api().scheduleSave('pendiente');
    });
    await view.unmount();

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith('pendiente');

    await act(async () => {
      jest.advanceTimersByTime(AUTOSAVE_DEBOUNCE_MS * 3);
    });
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('supports flush, cancel, saveNow, and error status', async () => {
    const onSave = jest.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const view = mount(onSave);
    await view.render();

    act(() => {
      view.api().scheduleSave('x');
      view.api().cancel();
      view.api().scheduleSave('y');
    });
    await act(async () => {
      view.api().flush();
    });
    expect(onSave).toHaveBeenCalledWith('y');

    await act(async () => {
      await view.api().saveNow('z');
    });
    expect(view.api().status).toBe('error');

    await view.unmount();
  });
});
