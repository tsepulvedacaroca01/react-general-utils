import { byteLength } from './buildEvent';
import type { FetchLike, Transport, TransportOptions } from './types';

export type { FetchLike, Transport, TransportOptions } from './types';

export const MAX_EVENTS_PER_BATCH = 10;
export const MAX_EVENTS_PER_BATCH_ANON = 5;
export const MAX_BODY_BYTES = 30 * 1024;
export const MAX_BODY_BYTES_ANON = 15 * 1024;
export const REQUEST_TIMEOUT_MS = 3000;
export const RETRY_DELAYS_MS = [1000, 3000];
const MAX_QUEUE = 50;

/** Planificador en tiempo inactivo del navegador con respaldo en `setTimeout`. */
export function scheduleWhenIdle(task: () => void): void {
  try {
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(() => task(), { timeout: 2000 });

      return;
    }

    setTimeout(task, 200);
  } catch {
    // Sin temporizadores disponibles.
  }
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Agrupa eventos en lotes que respetan los límites de cantidad y tamaño en bytes. */
export function packBatches(events: unknown[], anonymous: boolean): unknown[][] {
  const maxEvents = anonymous ? MAX_EVENTS_PER_BATCH_ANON : MAX_EVENTS_PER_BATCH;
  const maxBytes = anonymous ? MAX_BODY_BYTES_ANON : MAX_BODY_BYTES;
  const envelope = byteLength('{"events":[]}');
  const batches: unknown[][] = [];
  let current: unknown[] = [];
  let currentBytes = envelope;

  events.forEach((event) => {
    const size = byteLength(JSON.stringify(event)) + 1;

    if (current.length > 0 && (current.length >= maxEvents || currentBytes + size > maxBytes)) {
      batches.push(current);
      current = [];
      currentBytes = envelope;
    }

    if (envelope + size > maxBytes) return;

    current.push(event);
    currentBytes += size;
  });

  if (current.length > 0) batches.push(current);

  return batches;
}

/**
 * Transporte asíncrono con cola en memoria, agrupación por lotes, reintentos con back-off,
 * degradación automática a envío anónimo ante 401 y `keepalive` para envíos al cerrar pestaña.
 */
export function createTransport(options: TransportOptions): Transport {
  const {
    endpoint,
    getToken,
    schedule = scheduleWhenIdle,
    sleep = defaultSleep,
    timeoutMs = REQUEST_TIMEOUT_MS,
    retryDelaysMs = RETRY_DELAYS_MS,
  } = options;
  const fetchImpl: FetchLike | undefined =
    options.fetchImpl ?? (typeof fetch === 'function' ? (fetch as FetchLike) : undefined);

  let queue: unknown[] = [];
  let scheduled = false;
  let draining = false;
  let inFlight = 0;
  const waiters: Array<() => void> = [];

  function notifyIdle() {
    if (queue.length === 0 && inFlight === 0 && !scheduled && !draining) {
      waiters.splice(0).forEach((resolve) => resolve());
    }
  }

  async function attempt(
    body: string,
    token: string | null,
    keepalive: boolean,
  ): Promise<'done' | 'retry' | 'anonymous'> {
    if (!fetchImpl) return 'done';

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      if (token) headers.Authorization = `Bearer ${token}`;

      const timeout = new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          controller?.abort();
          reject(new Error('timeout'));
        }, timeoutMs);
      });
      const response = await Promise.race([
        fetchImpl(endpoint, {
          method: 'POST',
          headers,
          body,
          keepalive,
          credentials: 'omit',
          signal: controller?.signal,
        }),
        timeout,
      ]);

      if (response.ok) return 'done';
      if (response.status === 401 && token) return 'anonymous';
      if (response.status >= 400 && response.status < 500) return 'done';

      return 'retry';
    } catch {
      return 'retry';
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  async function deliver(events: unknown[], forceAnonymous: boolean): Promise<void> {
    try {
      const token = forceAnonymous ? null : getToken();
      const batches = packBatches(events, !token);

      for (const batch of batches) {
        const body = JSON.stringify({ events: batch });
        let outcome: 'done' | 'retry' | 'anonymous' = 'retry';

        for (let tries = 0; tries <= retryDelaysMs.length; tries += 1) {
          outcome = await attempt(body, token, true);

          if (outcome !== 'retry') break;

          if (tries < retryDelaysMs.length) {
            await sleep(retryDelaysMs[tries]);
          }
        }

        if (outcome === 'anonymous') {
          await deliver(batch, true);
        }
      }
    } catch {
      // Nunca lanzar desde el transporte de errores.
    }
  }

  async function drain(): Promise<void> {
    scheduled = false;
    draining = true;

    while (queue.length > 0) {
      const events = queue;

      queue = [];
      inFlight += 1;

      try {
        await deliver(events, false);
      } finally {
        inFlight -= 1;
      }
    }

    draining = false;
    notifyIdle();
  }

  function scheduleDrain() {
    if (scheduled || draining) return;

    scheduled = true;
    schedule(() => {
      void drain();
    });
  }

  return {
    enqueue(event) {
      try {
        queue.push(event);

        if (queue.length > MAX_QUEUE) queue = queue.slice(queue.length - MAX_QUEUE);

        scheduleDrain();
      } catch {
        // Nunca lanzar.
      }
    },
    flushNow() {
      try {
        if (queue.length === 0) return;

        const events = queue;

        queue = [];

        const token = getToken();

        packBatches(events, !token).forEach((batch) => {
          void attempt(JSON.stringify({ events: batch }), token, true);
        });
      } catch {
        // Nunca lanzar.
      }
    },
    idle() {
      if (queue.length === 0 && inFlight === 0 && !scheduled && !draining) return Promise.resolve();

      return new Promise<void>((resolve) => {
        waiters.push(resolve);
      });
    },
    size() {
      return queue.length;
    },
  };
}
