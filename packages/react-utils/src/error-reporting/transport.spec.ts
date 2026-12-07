import { createTransport, packBatches } from './transport';

describe('error-reporting/transport', () => {
  it('packs batches respecting authenticated vs anonymous count caps', () => {
    const items = Array.from({ length: 12 }, (_, index) => ({ id: index }));

    expect(packBatches(items, false).map((b) => b.length)).toEqual([10, 2]);
    expect(packBatches(items, true).map((b) => b.length)).toEqual([5, 5, 2]);
  });

  it('sends queued events, retries 5xx, and falls back to anonymous on 401', async () => {
    const fetchImpl = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: false, status: 401 })
      .mockResolvedValueOnce({ ok: true, status: 202 });

    const transport = createTransport({
      endpoint: 'https://telemetry.example.com/client-errors',
      getToken: () => 'expired-jwt',
      fetchImpl,
      schedule: (task) => queueMicrotask(task),
      sleep: async () => undefined,
      retryDelaysMs: [10],
    });

    transport.enqueue({ id: 1 });
    await transport.idle();

    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect((fetchImpl.mock.calls[0][1].headers as Record<string, string>).Authorization).toBe('Bearer expired-jwt');
    expect((fetchImpl.mock.calls[2][1].headers as Record<string, string>).Authorization).toBeUndefined();
  });
});
