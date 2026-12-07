import { replaceHistoryUrl } from './replaceHistoryUrl';

describe('replaceHistoryUrl', () => {
  it('updates url and as in history state while preserving other fields', () => {
    const replaceState = jest.fn();
    const win = {
      history: {
        state: { __N: true, key: 'abc', url: '/reset?token=secret', as: '/reset?token=secret' },
        replaceState,
      },
    } as unknown as Pick<Window, 'history'>;

    replaceHistoryUrl('/reset', win);

    expect(replaceState).toHaveBeenCalledWith(
      { __N: true, key: 'abc', url: '/reset', as: '/reset' },
      '',
      '/reset',
    );
  });

  it('preserves null history state', () => {
    const replaceState = jest.fn();
    const win = {
      history: { state: null, replaceState },
    } as unknown as Pick<Window, 'history'>;

    replaceHistoryUrl('/clean', win);

    expect(replaceState).toHaveBeenCalledWith(null, '', '/clean');
  });
});
