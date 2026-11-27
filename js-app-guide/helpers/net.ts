// Remote requests. Copy to src/lib/net.ts.

/** Rejects if `promise` has not settled after `ms`. The timer is cleared either way, so it never keeps the app alive. */
export function withTimeout<T>(promise: Promise<T>, ms: number, what = "request"): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${what} timed out`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

export interface FetchJsonOptions {
  timeoutMs?: number;
  headers?: Record<string, string>;
  /**
   * Field names to keep while parsing; everything else, nested objects included, is dropped.
   * The app heap is small (128 KiB by default), so prune large responses to what you use.
   */
  keep?: string[];
}

/** GETs a JSON resource over HTTP(S). Remote hosts need the bar on Wi-Fi. */
export async function fetchJson<T>(url: string, options: FetchJsonOptions = {}): Promise<T> {
  const { timeoutMs = 15_000, headers, keep } = options;
  const resp = await withTimeout(fetch(url, headers ? { headers } : undefined), timeoutMs, url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const text = await withTimeout(resp.text(), timeoutMs, url);
  if (!keep) return JSON.parse(text) as T;
  const kept = new Set(keep);
  return JSON.parse(text, (key, value) => (key === "" || /^\d+$/.test(key) || kept.has(key) ? value : undefined)) as T;
}

/** Retry delays that double after each failure, up to `maxMs`. Never retry in a tight loop. */
export class Backoff {
  private failures = 0;
  private readonly baseMs: number;
  private readonly maxMs: number;

  constructor(baseMs = 5_000, maxMs = 300_000) {
    this.baseMs = baseMs;
    this.maxMs = maxMs;
  }

  /** Records a failure and returns how long to wait before the next try. */
  fail(): number {
    this.failures += 1;
    return Math.min(this.maxMs, this.baseMs * 2 ** (this.failures - 1));
  }

  reset(): void {
    this.failures = 0;
  }
}
