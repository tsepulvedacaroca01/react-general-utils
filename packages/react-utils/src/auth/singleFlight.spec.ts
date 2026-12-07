import { singleFlight } from './singleFlight';

describe('singleFlight', () => {
  it('shares a single in-flight promise for concurrent callers with the same key', async () => {
    let resolveTask!: (value: string) => void;
    const task = jest.fn(
      () =>
        new Promise<string>((resolve) => {
          resolveTask = resolve;
        }),
    );

    const first = singleFlight('refresh', task);
    const second = singleFlight('refresh', task);

    expect(task).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);

    resolveTask('new-token');
    await expect(Promise.all([first, second])).resolves.toEqual(['new-token', 'new-token']);
  });

  it('runs a new task after the previous one settles (resolve or reject)', async () => {
    const failing = jest.fn().mockRejectedValueOnce(new Error('boom'));
    await expect(singleFlight('k', failing)).rejects.toThrow('boom');

    const succeeding = jest.fn().mockResolvedValueOnce('ok');
    await expect(singleFlight('k', succeeding)).resolves.toBe('ok');
  });
});
