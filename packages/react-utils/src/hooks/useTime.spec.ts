/**
 * @jest-environment jsdom
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import { MINUTE_TICK_MS, useMinuteTick } from './useTime';

function mountTicker(enabled: boolean) {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.createElement('div'));
  let tick = -1;

  function Probe({ active }: { active: boolean }) {
    tick = useMinuteTick(active);
    return null;
  }

  return {
    render: (active = enabled) =>
      act(async () => root.render(React.createElement(Probe, { active }))),
    unmount: () => act(async () => root.unmount()),
    tick: () => tick,
  };
}

describe('useMinuteTick', () => {
  let setIntervalSpy: jest.SpyInstance;
  let clearIntervalSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-07T12:00:00Z'));
    setIntervalSpy = jest.spyOn(global, 'setInterval');
    clearIntervalSpy = jest.spyOn(global, 'clearInterval');
  });

  afterEach(() => {
    setIntervalSpy.mockRestore();
    clearIntervalSpy.mockRestore();
    jest.useRealTimers();
  });

  const minuteIntervalCalls = () =>
    setIntervalSpy.mock.calls.filter(([, ms]) => ms === MINUTE_TICK_MS).length;

  it('starts no interval when disabled (opt-in static mode)', async () => {
    const probe = mountTicker(false);

    await probe.render(false);
    expect(minuteIntervalCalls()).toBe(0);
    expect(probe.tick()).toBe(0);

    await act(async () => jest.advanceTimersByTime(MINUTE_TICK_MS * 3));
    expect(probe.tick()).toBe(0);

    await probe.unmount();
    expect(clearIntervalSpy).not.toHaveBeenCalled();
  });

  it('shares a single 60s interval across multiple subscribers and advances every minute', async () => {
    const a = mountTicker(true);
    const b = mountTicker(true);
    const c = mountTicker(true);

    await a.render(true);
    await b.render(true);
    await c.render(true);

    expect(minuteIntervalCalls()).toBe(1);
    const initial = a.tick();
    expect(b.tick()).toBe(initial);
    expect(c.tick()).toBe(initial);

    await act(async () => jest.advanceTimersByTime(MINUTE_TICK_MS - 1));
    expect(a.tick()).toBe(initial);

    await act(async () => jest.advanceTimersByTime(1));
    expect(a.tick()).toBe(initial + 1);
    expect(b.tick()).toBe(initial + 1);
    expect(c.tick()).toBe(initial + 1);

    await act(async () => jest.advanceTimersByTime(MINUTE_TICK_MS));
    expect(a.tick()).toBe(initial + 2);
    expect(b.tick()).toBe(initial + 2);

    await a.unmount();
    await b.unmount();
    expect(clearIntervalSpy).not.toHaveBeenCalled();

    await c.unmount();
    expect(clearIntervalSpy).toHaveBeenCalledTimes(1);
  });

  it('clears the shared interval when toggled to static and restarts when re-enabled', async () => {
    const probe = mountTicker(true);

    await probe.render(true);
    expect(minuteIntervalCalls()).toBe(1);

    await probe.render(false);
    expect(clearIntervalSpy).toHaveBeenCalledTimes(1);

    await probe.render(true);
    expect(minuteIntervalCalls()).toBe(2);

    await probe.unmount();
    expect(clearIntervalSpy).toHaveBeenCalledTimes(2);
  });
});
