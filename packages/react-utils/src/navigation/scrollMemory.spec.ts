import {
  parseScrollMemory,
  recallScroll,
  rememberScroll,
  SCROLL_MAX_AGE_MS,
} from './scrollMemory';

describe('scrollMemory', () => {
  it('remembers, recalls, forgets y<=0, and expires stale entries', () => {
    const t0 = 10_000;
    const mem = rememberScroll({}, '/orders?page=2', 420.6, t0);

    expect(recallScroll(mem, '/orders?page=2', t0 + 100)).toBe(421);
    expect(recallScroll(mem, '/orders?page=2', t0 + SCROLL_MAX_AGE_MS + 1)).toBeNull();

    const cleared = rememberScroll(mem, '/orders?page=2', 0, t0 + 200);
    expect(recallScroll(cleared, '/orders?page=2', t0 + 200)).toBeNull();
  });

  it('defensively parses invalid JSON and filters malformed entries', () => {
    expect(parseScrollMemory('not-json')).toEqual({});
    expect(
      parseScrollMemory(
        JSON.stringify({
          '/ok': { y: 120, savedAt: 1 },
          '/zero': { y: 0, savedAt: 1 },
          '/bad': 'nope',
        }),
      ),
    ).toEqual({ '/ok': { y: 120, savedAt: 1 } });
  });
});
