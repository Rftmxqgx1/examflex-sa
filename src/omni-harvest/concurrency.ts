/**
 * In-process concurrency + rate-limiting primitives for OmniHarvest.
 *
 * These replace the old single-threaded, sequentially-awaited crawl with a
 * sharded, bounded-concurrency model so we can 100x throughput on one machine
 * without adding queue infrastructure.
 */

/**
 * Token-bucket rate limiter, one instance per target host.
 * Sustains `rps` requests/second (with a `burst` headroom) per host so we stay
 * polite while still firing many requests in parallel across hosts/sources.
 */
export class RateLimiter {
  private tokens: number;
  private lastRefill = Date.now();

  constructor(
    private readonly rps: number,
    private readonly burst: number = Math.max(1, rps),
  ) {
    this.tokens = this.burst;
  }

  async acquire(): Promise<void> {
    // Cap how long a single turn can wait to avoid starving the event loop.
    for (let guard = 0; guard < 1000; guard++) {
      const now = Date.now();
      const elapsedSec = (now - this.lastRefill) / 1000;
      this.tokens = Math.min(this.burst, this.tokens + elapsedSec * this.rps);
      this.lastRefill = now;

      if (this.tokens >= 1) {
        this.tokens -= 1;
        return;
      }

      const waitMs = Math.min(((1 - this.tokens) / this.rps) * 1000, 250);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
}

/**
 * Run `fn` over `items` with at most `limit` in flight at once.
 * Results preserve input order; individual rejections are surfaced to the caller.
 */
export async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const safeLimit = Math.max(1, Math.min(limit, items.length || 1));
  const results = new Array<R>(items.length);
  let cursor = 0;

  const worker = async (): Promise<void> => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index], index);
    }
  };

  await Promise.all(Array.from({ length: safeLimit }, () => worker()));
  return results;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
