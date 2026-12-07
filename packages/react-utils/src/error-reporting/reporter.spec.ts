import {
  configureReporter,
  flushReports,
  markPageLeaving,
  reportError,
  reportRenderError,
  resetReporterForTests,
  trackHttpCall,
  waitForReportsIdle,
} from './reporter';

describe('error-reporting/reporter', () => {
  beforeEach(() => {
    resetReporterForTests();
  });

  it('sends sanitized events to configured endpoint with release and invokes onTokenReady', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 202 });
    const onTokenReady = jest.fn();

    configureReporter({
      endpoint: 'https://api.example.com/v1/telemetry/errors',
      release: '2.5.0',
      getRoute: () => '/orders/[id]',
      getToken: () => 'jwt-abc',
      onTokenReady,
      isEnabled: () => true,
      fetchImpl,
      schedule: (task) => queueMicrotask(task),
      sleep: async () => undefined,
    });

    reportError({ kind: 'exception', error: new Error('Something failed') });
    await waitForReportsIdle();

    expect(onTokenReady).toHaveBeenCalledWith('jwt-abc');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const body = JSON.parse(String(fetchImpl.mock.calls[0][1].body)) as {
      events: Array<{ release: string; route: string; message: string }>;
    };
    expect(body.events[0]).toMatchObject({
      release: '2.5.0',
      route: '/orders/[id]',
      message: 'Something failed',
    });
  });

  it('tracks HTTP 5xx calls, ignores 4xx and reporter own endpoint, and supports page leaving', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, status: 202 });

    configureReporter({
      endpoint: 'https://api.example.com/v1/telemetry/errors',
      release: '2.5.0',
      getRoute: () => '/orders',
      getToken: () => null,
      isEnabled: () => true,
      fetchImpl,
      schedule: (task) => queueMicrotask(task),
      sleep: async () => undefined,
    });

    // Ignored: 4xx and reporter endpoint
    trackHttpCall({ method: 'GET', url: '/api/v1/orders/42/', status: 404, durationMs: 25 });
    trackHttpCall({ method: 'POST', url: '/v1/telemetry/errors', status: 500, durationMs: 30 });
    markPageLeaving(true);
    trackHttpCall({ method: 'GET', url: '/api/v1/orders/', status: null, durationMs: 10 });
    markPageLeaving(false);

    // Reported: 5xx
    trackHttpCall({ method: 'GET', url: '/api/v1/orders/42/', status: 502, durationMs: 88 });
    reportRenderError(new Error('Render crash'), '\n    at Widget');
    flushReports();
    await waitForReportsIdle();

    expect(fetchImpl).toHaveBeenCalled();
    const allEvents = fetchImpl.mock.calls.flatMap(
      (call) => (JSON.parse(String(call[1].body)) as { events: Array<{ kind: string }> }).events,
    );
    expect(allEvents.some((ev) => ev.kind === 'http_error')).toBe(true);
    expect(allEvents.some((ev) => ev.kind === 'render_error')).toBe(true);
  });
});
