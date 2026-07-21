import { Injectable, Logger, OnModuleDestroy } from "@nestjs/common";

/**
 * NestJS wrapper around wigolo-sdk. Manages the local daemon lifecycle and
 * exposes fetch / crawl / search methods that replace the old undici HTTP layer.
 *
 * Set WIGOLO_BASE_URL to point at an external daemon (e.g. Docker sidecar).
 * Otherwise the first call to `getClient()` spawns a local daemon via `npx wigolo serve`.
 *
 * wigolo-sdk is ESM-only, so all imports are dynamic to stay compatible with
 * the NestJS CommonJS build.
 */
@Injectable()
export class WigoloService implements OnModuleDestroy {
  private readonly logger = new Logger(WigoloService.name);
  private client: any = null;
  private localClient: any = null;

  /**
   * Return a WigoloClient. Reuses an existing connection; spawns a local
   * daemon on first call when no external WIGOLO_BASE_URL is configured.
   */
  async getClient(): Promise<any> {
    if (this.client) return this.client;

    const externalUrl = process.env.WIGOLO_BASE_URL;
    if (externalUrl) {
      const { WigoloClient } = await import("wigolo-sdk");
      this.client = new WigoloClient({
        baseUrl: externalUrl,
        token: process.env.WIGOLO_API_TOKEN || undefined,
        timeoutMs: 60000,
      });
      this.logger.log(`Connected to external wigolo at ${externalUrl}`);
      return this.client;
    }

    try {
      const { createLocalClient } = await import("wigolo-sdk/local");
      this.localClient = await createLocalClient({ timeoutMs: 60000 });
      this.client = this.localClient.client;
      this.logger.log(`wigolo daemon ${this.localClient.owned ? "started" : "attached"} on local loopback`);
      return this.client;
    } catch (err) {
      this.logger.warn(`Failed to start wigolo daemon: ${(err as Error).message} — falling back to undici`);
      throw err;
    }
  }

  /** Check if wigolo is reachable. */
  async isHealthy(): Promise<boolean> {
    try {
      const client = await this.getClient();
      const health = await client.health();
      return health.status === "ok" || health.status === "healthy";
    } catch {
      return false;
    }
  }

  /**
   * Fetch a single URL through wigolo's tiered fetch router.
   * Returns markdown content (or null on failure).
   */
  async fetchPage(
    url: string,
    opts: { renderJs?: boolean; maxChars?: number; forceRefresh?: boolean } = {},
  ): Promise<{ markdown: string; title: string; links: string[] } | null> {
    try {
      const client = await this.getClient();
      const res = await client.fetch({
        url,
        render_js: opts.renderJs ?? true,
        max_chars: opts.maxChars ?? 500_000,
        force_refresh: opts.forceRefresh ?? false,
      });

      if (res.error) {
        this.logger.warn(`wigolo fetch error for ${url}: ${res.error}`);
        return null;
      }

      return {
        markdown: res.markdown || "",
        title: res.title || "",
        links: (res.links || []).map((l: any) => (typeof l === "string" ? l : l.url || "")),
      };
    } catch (err) {
      this.logger.warn(`wigolo fetch failed for ${url}: ${(err as Error).message}`);
      return null;
    }
  }

  /**
   * Crawl a site using wigolo's multi-page crawler.
   * Returns an array of { url, markdown, title } for each crawled page.
   */
  async crawlSite(
    url: string,
    opts: {
      maxDepth?: number;
      maxPages?: number;
      strategy?: "bfs" | "dfs" | "sitemap" | "map";
      includePatterns?: string[];
      excludePatterns?: string[];
    } = {},
  ): Promise<Array<{ url: string; markdown: string; title: string }>> {
    try {
      const client = await this.getClient();
      const res = await client.crawl({
        url,
        max_depth: opts.maxDepth ?? 3,
        max_pages: opts.maxPages ?? 50,
        strategy: opts.strategy ?? "bfs",
        include_patterns: opts.includePatterns,
        exclude_patterns: opts.excludePatterns,
      });

      if (res.error) {
        this.logger.warn(`wigolo crawl error for ${url}: ${res.error}`);
        return [];
      }

      return (res.pages || []).map((p: any) => ({
        url: p.url || "",
        markdown: p.markdown || p.content || "",
        title: p.title || "",
      }));
    } catch (err) {
      this.logger.warn(`wigolo crawl failed for ${url}: ${(err as Error).message}`);
      return [];
    }
  }

  /**
   * Search the web via wigolo's multi-engine search.
   * Returns results with titles, URLs, and excerpts.
   */
  async search(
    query: string | string[],
    opts: {
      maxResults?: number;
      includeDomains?: string[];
      searchDepth?: "ultra-fast" | "fast" | "balanced" | "deep";
    } = {},
  ): Promise<Array<{ title: string; url: string; excerpt: string; score: number }>> {
    try {
      const client = await this.getClient();
      const res = await client.search({
        query,
        max_results: opts.maxResults ?? 10,
        include_domains: opts.includeDomains,
        search_depth: opts.searchDepth ?? "balanced",
      });

      if (res.error) {
        this.logger.warn(`wigolo search error: ${res.error}`);
        return [];
      }

      return (res.results || []).map((r: any) => ({
        title: r.title || "",
        url: r.url || "",
        excerpt: r.excerpt || r.snippet || "",
        score: r.evidence_score?.final || r.score || 0,
      }));
    } catch (err) {
      this.logger.warn(`wigolo search failed: ${(err as Error).message}`);
      return [];
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.localClient?.owned) {
      await this.localClient.close();
      this.logger.log("wigolo daemon stopped");
    }
  }
}
