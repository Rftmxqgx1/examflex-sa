declare module "wigolo-sdk" {
  export class WigoloClient {
    constructor(options?: {
      baseUrl?: string;
      token?: string;
      timeoutMs?: number;
    });
    search(params: any, call?: any): Promise<any>;
    fetch(params: any, call?: any): Promise<any>;
    crawl(params: any, call?: any): Promise<any>;
    cache(params?: any, call?: any): Promise<any>;
    extract(params?: any, call?: any): Promise<any>;
    findSimilar(params?: any, call?: any): Promise<any>;
    research(params: any, call?: any): Promise<any>;
    agent(params: any, call?: any): Promise<any>;
    diff(params?: any, call?: any): Promise<any>;
    watch(params: any, call?: any): Promise<any>;
    health(call?: any): Promise<any>;
    listTools(call?: any): Promise<any>;
    openapi(call?: any): Promise<any>;
  }
}

declare module "wigolo-sdk/local" {
  import { WigoloClient } from "wigolo-sdk";
  export interface LocalClient {
    client: WigoloClient;
    owned: boolean;
    close(): Promise<void>;
  }
  export function createLocalClient(opts?: {
    port?: number;
    command?: string[];
    token?: string;
    timeoutMs?: number;
  }): Promise<LocalClient>;
}
