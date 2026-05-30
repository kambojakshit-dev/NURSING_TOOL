import NodeCache from "node-cache";

const TEN_MINUTES_IN_SECONDS = 600;

class DocumentCache {
  private cache: NodeCache;

  constructor() {
    this.cache = new NodeCache({
      stdTTL: TEN_MINUTES_IN_SECONDS,
      checkperiod: 120, // cleanup every 2 min
    });
  }

  set(documentId: string, extractedText: string): void {
    this.cache.set(documentId, extractedText);
  }

  get(documentId: string): string | undefined {
    return this.cache.get<string>(documentId);
  }

  delete(documentId: string): void {
    this.cache.del(documentId);
  }
}

export const documentCache = new DocumentCache();