/**
 * @jest-environment jsdom
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import useDelayedFlag, { DELAYED_FLAG_MS } from './useDelayedFlag';

function mount() {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.createElement('div'));
  let value = false;

  function Probe({ flag }: { flag: boolean }) {
    value = useDelayedFlag(flag);
    return null;
  }

  return {
    render: (flag: boolean) => act(async () => root.render(React.createElement(Probe, { flag }))),
    unmount: () => act(async () => root.unmount()),
    value: () => value,
  };
}

describe('useDelayedFlag', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays false while wait is shorter than delayMs', async () => {
    const probe = mount();

    await probe.render(true);
    await act(async () => {
      jest.advanceTimersByTime(DELAYED_FLAG_MS - 1);
    });
    expect(probe.value()).toBe(false);

    await probe.render(false);
    await act(async () => {
      jest.advanceTimersByTime(DELAYED_FLAG_MS * 2);
    });
    expect(probe.value()).toBe(false);

    await probe.unmount();
  });

  it('turns true once delay elapses and drops immediately when flag turns false', async () => {
    const probe = mount();

    await probe.render(true);
    await act(async () => {
      jest.advanceTimersByTime(DELAYED_FLAG_MS);
    });
    expect(probe.value()).toBe(true);

    await probe.render(false);
    expect(probe.value()).toBe(false);

    await probe.unmount();
  });
});
