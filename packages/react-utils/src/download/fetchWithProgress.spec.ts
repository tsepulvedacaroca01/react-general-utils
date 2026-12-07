import fetchWithProgress, { FileFetchError } from './fetchWithProgress';

describe('fetchWithProgress', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('concatenates streamed chunks and reports final progress', async () => {
    const chunkA = new Uint8Array([1, 2, 3]);
    const chunkB = new Uint8Array([4, 5]);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(chunkA);
        controller.enqueue(chunkB);
        controller.close();
      },
    });

    global.fetch = jest.fn().mockResolvedValue(
      new Response(stream, {
        status: 200,
        headers: { 'Content-Length': '5' },
      }),
    );

    const progress = jest.fn();
    const buffer = await fetchWithProgress('https://files.example.com/report.pdf', {
      onProgress: progress,
    });

    expect(Array.from(new Uint8Array(buffer))).toEqual([1, 2, 3, 4, 5]);
    expect(progress).toHaveBeenLastCalledWith({ loaded: 5, total: 5 });
  });

  it('throws FileFetchError with HTTP status on non-OK responses', async () => {
    global.fetch = jest.fn().mockResolvedValue(new Response(null, { status: 404 }));

    await expect(fetchWithProgress('https://files.example.com/missing.pdf')).rejects.toMatchObject({
      name: 'FileFetchError',
      status: 404,
    });
  });

  it('throws FileFetchError with null status on network error and rethrows aborts', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('network down'));

    await expect(fetchWithProgress('https://files.example.com/a.pdf')).rejects.toBeInstanceOf(FileFetchError);
    await expect(fetchWithProgress('https://files.example.com/a.pdf')).rejects.toMatchObject({ status: null });

    const controller = new AbortController();
    const abortError = new Error('aborted');
    controller.abort();
    global.fetch = jest.fn().mockRejectedValue(abortError);

    await expect(
      fetchWithProgress('https://files.example.com/a.pdf', { signal: controller.signal }),
    ).rejects.toBe(abortError);
  });
});
