export interface ChunkedRunOptions {
  readonly chunkSize?: number;
  readonly onProgress?: (done: number, total: number) => void;
  readonly yieldToEventLoop?: boolean;
  readonly signal?: AbortSignal;
}

export interface ChunkedRunStats {
  readonly total: number;
  readonly processed: number;
  readonly chunks: number;
  readonly aborted: boolean;
  readonly elapsedMs: number;
}

/**
 * Process large arrays in UI-friendly chunks with optional AbortSignal cancellation
 * and progress callbacks (zero bundler-specific worker URL requirements).
 */
export async function runChunkedBatch<T, R>(
  items: readonly T[],
  fn: (item: T, index: number) => R,
  options: ChunkedRunOptions = {}
): Promise<{ readonly results: R[]; readonly stats: ChunkedRunStats }> {
  const started = typeof performance !== "undefined" ? performance.now() : Date.now();
  const chunkSize = Math.max(1, Math.floor(options.chunkSize ?? 500));
  const yieldLoop = options.yieldToEventLoop ?? true;
  const results: R[] = [];
  let chunks = 0;
  let aborted = false;

  for (let i = 0; i < items.length; i += chunkSize) {
    if (options.signal?.aborted) {
      aborted = true;
      break;
    }
    const end = Math.min(items.length, i + chunkSize);
    for (let j = i; j < end; j++) {
      results.push(fn(items[j]!, j));
    }
    chunks++;
    options.onProgress?.(end, items.length);
    if (yieldLoop && end < items.length) {
      await new Promise<void>((r) => setTimeout(r, 0));
    }
  }

  const ended = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    results,
    stats: {
      total: items.length,
      processed: results.length,
      chunks,
      aborted,
      elapsedMs: Number(Math.max(0, ended - started).toFixed(2)),
    },
  };
}

/** Bounded-concurrency async task pool with deterministic output order. */
export async function runWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const limit = Math.max(1, Math.min(64, Math.floor(concurrency)));
  const out = new Array<R>(items.length);
  let nextIdx = 0;

  const runner = async () => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= items.length) return;
      out[idx] = await worker(items[idx]!, idx);
    }
  };

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => runner());
  await Promise.all(workers);
  return out;
}
