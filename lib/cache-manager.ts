import { createHash } from "crypto"

export interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
  cost: number
  hitCount: number
}

export interface CacheStats {
  totalEntries: number
  totalHits: number
  totalMisses: number
  hitRate: number
  totalCostSaved: number
  memoryUsage: number
}

export class CacheManager<T> {
  private cache = new Map<string, CacheEntry<T>>()
  private maxSize: number
  private defaultTTL: number
  private stats = {
    hits: 0,
    misses: 0,
    totalCostSaved: 0,
  }

  constructor(maxSize = 1000, defaultTTL = 3600000) {
    // 1 hour default TTL
    this.maxSize = maxSize
    this.defaultTTL = defaultTTL

    // Cleanup expired entries every 5 minutes
    setInterval(() => this.cleanup(), 300000)
  }

  generateKey(text: string, options?: any): string {
    const content = JSON.stringify({ text: text.slice(0, 1000), options }) // Use first 1000 chars for key
    return createHash("sha256").update(content).digest("hex")
  }

  set(key: string, data: T, cost = 0, ttl?: number): void {
    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize) {
      this.evictOldest()
    }

    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL,
      cost,
      hitCount: 0,
    }

    this.cache.set(key, entry)
  }

  get(key: string): T | null {
    const entry = this.cache.get(key)

    if (!entry) {
      this.stats.misses++
      return null
    }

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.misses++
      return null
    }

    // Update hit stats
    entry.hitCount++
    this.stats.hits++
    this.stats.totalCostSaved += entry.cost

    return entry.data
  }

  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
    this.stats = { hits: 0, misses: 0, totalCostSaved: 0 }
  }

  getStats(): CacheStats {
    const totalRequests = this.stats.hits + this.stats.misses
    const hitRate = totalRequests > 0 ? this.stats.hits / totalRequests : 0

    let memoryUsage = 0
    for (const entry of this.cache.values()) {
      memoryUsage += JSON.stringify(entry).length
    }

    return {
      totalEntries: this.cache.size,
      totalHits: this.stats.hits,
      totalMisses: this.stats.misses,
      hitRate,
      totalCostSaved: this.stats.totalCostSaved,
      memoryUsage,
    }
  }

  private evictOldest(): void {
    let oldestKey = ""
    let oldestTime = Date.now()

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }

  private cleanup(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach((key) => this.cache.delete(key))
  }

  // Get cache entries sorted by hit count for analytics
  getPopularEntries(limit = 10): Array<{ key: string; hitCount: number; cost: number }> {
    const entries = Array.from(this.cache.entries())
      .map(([key, entry]) => ({
        key: key.slice(0, 16) + "...", // Truncate for display
        hitCount: entry.hitCount,
        cost: entry.cost,
      }))
      .sort((a, b) => b.hitCount - a.hitCount)
      .slice(0, limit)

    return entries
  }
}

// Global cache instances
export const perplexityCache = new CacheManager<any>(500, 7200000) // 2 hours TTL
export const semanticsCache = new CacheManager<any>(500, 7200000)
export const patternsCache = new CacheManager<any>(500, 3600000) // 1 hour TTL
export const enhancedResultsCache = new CacheManager<any>(200, 1800000) // 30 minutes TTL
