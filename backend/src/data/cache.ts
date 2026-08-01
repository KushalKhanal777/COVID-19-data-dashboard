interface CacheEntry {
  value: unknown
  expiresAt: number
}

/**
 * Minimal in-memory TTL cache used to shield the upstream API
 * from excessive requests. Entries are refreshed lazily on read.
 */
export class TTLCache {
  private store = new Map<string, CacheEntry>()

  constructor(private defaultTtlMs: number) {}

  get<T>(key: string): T | null {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.value as T
  }

  set<T>(key: string, value: T, ttlMs?: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + (ttlMs ?? this.defaultTtlMs) })
  }

  has(key: string): boolean {
    return this.get(key) !== null
  }

  delete(key: string): void {
    this.store.delete(key)
  }

  clear(): void {
    this.store.clear()
  }

  size(): number {
    return this.store.size
  }
}
