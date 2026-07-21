import { Agent, fetch as undiciFetch } from "undici";

/**
 * Shared keep-alive HTTP client for OmniHarvest, built on undici (already a
 * dependency) instead of per-call axios instances. Connection reuse + HTTP/2
 * pipelining + brotli is a meaningful part of the throughput gain.
 *
 * This is the FALLBACK when wigolo is not available. The primary fetch layer
 * is WigoloService.fetchPage() which uses wigolo's tiered fetch router with
 * anti-bot escalation, browser fallback, and per-domain learning.
 */
const agent = new Agent({
  keepAliveTimeout: 30000,
  headersTimeout: 30000,
  bodyTimeout: 60000,
  pipelining: 10,
});

const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export async function fetchText(url: string, timeoutMs = 30000): Promise<string> {
  const res = await undiciFetch(url, {
    dispatcher: agent,
    headers: {
      "User-Agent": USER_AGENT,
      "Accept-Encoding": "gzip, br, deflate",
      Accept: "text/html,application/xhtml+xml,application/pdf,*/*",
      "Accept-Language": "en-US,en;q=0.9",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.text();
}
