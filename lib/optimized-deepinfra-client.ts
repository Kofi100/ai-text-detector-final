import { DeepInfraClient } from "./deepinfra-client"
import { BatchProcessor } from "./batch-processor"
import { perplexityCache, semanticsCache, patternsCache } from "./cache-manager"

interface OptimizedAnalysisOptions {
  enableCaching?: boolean
  enableBatching?: boolean
  similarityThreshold?: number
  priority?: number
}

interface CostTracker {
  totalRequests: number
  totalTokens: number
  estimatedCost: number
  cacheHits: number
  cacheMisses: number
  batchEfficiency: number
}

export class OptimizedDeepInfraClient extends DeepInfraClient {
  private perplexityBatcher: BatchProcessor<string, any>
  private semanticsBatcher: BatchProcessor<string, any>
  private patternsBatcher: BatchProcessor<string, any>
  private costTracker: CostTracker = {
    totalRequests: 0,
    totalTokens: 0,
    estimatedCost: 0,
    cacheHits: 0,
    cacheMisses: 0,
    batchEfficiency: 0,
  }

  constructor(apiKey: string) {
    super(apiKey)

    // Initialize batch processors
    this.perplexityBatcher = new BatchProcessor(this.batchAnalyzePerplexity.bind(this), {
      maxBatchSize: 5,
      maxWaitTime: 3000,
      maxConcurrentBatches: 2,
      costPerRequest: 0.002,
    })

    this.semanticsBatcher = new BatchProcessor(this.batchAnalyzeSemantics.bind(this), {
      maxBatchSize: 8,
      maxWaitTime: 2000,
      maxConcurrentBatches: 2,
      costPerRequest: 0.001,
    })

    this.patternsBatcher = new BatchProcessor(this.batchDetectAIPatterns.bind(this), {
      maxBatchSize: 6,
      maxWaitTime: 2500,
      maxConcurrentBatches: 2,
      costPerRequest: 0.003,
    })
  }

  async optimizedAnalyzePerplexity(
    text: string,
    model = "meta-llama/Llama-2-70b-chat-hf",
    options: OptimizedAnalysisOptions = {},
  ) {
    const { enableCaching = true, enableBatching = true, similarityThreshold = 0.85, priority = 0 } = options

    // Check cache first
    if (enableCaching) {
      const cacheKey = perplexityCache.generateKey(text, { model })
      const cached = perplexityCache.get(cacheKey)
      if (cached) {
        this.costTracker.cacheHits++
        return cached
      }
      this.costTracker.cacheMisses++
    }

    // Check for similar texts in cache
    if (enableCaching && similarityThreshold > 0) {
      const similarResult = this.findSimilarCachedResult(text, perplexityCache, similarityThreshold)
      if (similarResult) {
        this.costTracker.cacheHits++
        return similarResult
      }
    }

    let result
    if (enableBatching) {
      result = await this.perplexityBatcher.add(text, priority)
    } else {
      result = await super.analyzePerplexity(text, model)
    }

    // Cache the result
    if (enableCaching) {
      const cacheKey = perplexityCache.generateKey(text, { model })
      const estimatedCost = Math.ceil(text.length / 4) * 0.000002 // Rough cost estimate
      perplexityCache.set(cacheKey, result, estimatedCost)
    }

    this.updateCostTracker(text, 0.002)
    return result
  }

  async optimizedAnalyzeSemantics(
    text: string,
    model = "microsoft/DialoGPT-large",
    options: OptimizedAnalysisOptions = {},
  ) {
    const { enableCaching = true, enableBatching = true, similarityThreshold = 0.85, priority = 0 } = options

    if (enableCaching) {
      const cacheKey = semanticsCache.generateKey(text, { model })
      const cached = semanticsCache.get(cacheKey)
      if (cached) {
        this.costTracker.cacheHits++
        return cached
      }
      this.costTracker.cacheMisses++
    }

    if (enableCaching && similarityThreshold > 0) {
      const similarResult = this.findSimilarCachedResult(text, semanticsCache, similarityThreshold)
      if (similarResult) {
        this.costTracker.cacheHits++
        return similarResult
      }
    }

    let result
    if (enableBatching) {
      result = await this.semanticsBatcher.add(text, priority)
    } else {
      result = await super.analyzeSemantics(text, model)
    }

    if (enableCaching) {
      const cacheKey = semanticsCache.generateKey(text, { model })
      const estimatedCost = Math.ceil(text.length / 4) * 0.000001
      semanticsCache.set(cacheKey, result, estimatedCost)
    }

    this.updateCostTracker(text, 0.001)
    return result
  }

  async optimizedDetectAIPatterns(
    text: string,
    model = "meta-llama/Llama-2-13b-chat-hf",
    options: OptimizedAnalysisOptions = {},
  ) {
    const { enableCaching = true, enableBatching = true, similarityThreshold = 0.85, priority = 0 } = options

    if (enableCaching) {
      const cacheKey = patternsCache.generateKey(text, { model })
      const cached = patternsCache.get(cacheKey)
      if (cached) {
        this.costTracker.cacheHits++
        return cached
      }
      this.costTracker.cacheMisses++
    }

    if (enableCaching && similarityThreshold > 0) {
      const similarResult = this.findSimilarCachedResult(text, patternsCache, similarityThreshold)
      if (similarResult) {
        this.costTracker.cacheHits++
        return similarResult
      }
    }

    let result
    if (enableBatching) {
      result = await this.patternsBatcher.add(text, priority)
    } else {
      result = await super.detectAIPatterns(text, model)
    }

    if (enableCaching) {
      const cacheKey = patternsCache.generateKey(text, { model })
      const estimatedCost = Math.ceil(text.length / 4) * 0.000003
      patternsCache.set(cacheKey, result, estimatedCost)
    }

    this.updateCostTracker(text, 0.003)
    return result
  }

  // Batch processing methods
  private async batchAnalyzePerplexity(texts: string[]): Promise<any[]> {
    const results = await Promise.all(texts.map((text) => super.analyzePerplexity(text)))
    return results
  }

  private async batchAnalyzeSemantics(texts: string[]): Promise<any[]> {
    const results = await Promise.all(texts.map((text) => super.analyzeSemantics(text)))
    return results
  }

  private async batchDetectAIPatterns(texts: string[]): Promise<any[]> {
    const results = await Promise.all(texts.map((text) => super.detectAIPatterns(text)))
    return results
  }

  private findSimilarCachedResult(text: string, cache: any, threshold: number): any {
    // This is a simplified implementation
    // In production, you'd want a more sophisticated similarity search
    const stats = cache.getStats()
    if (stats.totalEntries === 0) return null

    // For now, return null - would need to implement similarity search in cache
    return null
  }

  private updateCostTracker(text: string, baseCost: number): void {
    this.costTracker.totalRequests++
    const tokens = Math.ceil(text.length / 4)
    this.costTracker.totalTokens += tokens
    this.costTracker.estimatedCost += baseCost
  }

  getCostAnalytics() {
    const perplexityStats = this.perplexityBatcher.getStats()
    const semanticsStats = this.semanticsBatcher.getStats()
    const patternsStats = this.patternsBatcher.getStats()

    return {
      costTracker: this.costTracker,
      caching: {
        perplexity: perplexityCache.getStats(),
        semantics: semanticsCache.getStats(),
        patterns: patternsCache.getStats(),
      },
      batching: {
        perplexity: perplexityStats,
        semantics: semanticsStats,
        patterns: patternsStats,
      },
      optimization: {
        totalCostSaved:
          perplexityCache.getStats().totalCostSaved +
          semanticsCache.getStats().totalCostSaved +
          patternsCache.getStats().totalCostSaved +
          perplexityStats.totalCostSaved +
          semanticsStats.totalCostSaved +
          patternsStats.totalCostSaved,
        cacheHitRate:
          this.costTracker.totalRequests > 0
            ? this.costTracker.cacheHits / (this.costTracker.cacheHits + this.costTracker.cacheMisses)
            : 0,
        averageBatchEfficiency: (perplexityStats.efficiency + semanticsStats.efficiency + patternsStats.efficiency) / 3,
      },
    }
  }

  clearCaches(): void {
    perplexityCache.clear()
    semanticsCache.clear()
    patternsCache.clear()
  }

  getBatchingStats() {
    return {
      perplexity: this.perplexityBatcher.getStats(),
      semantics: this.semanticsBatcher.getStats(),
      patterns: this.patternsBatcher.getStats(),
    }
  }
}

export function createOptimizedDeepInfraClient(): OptimizedDeepInfraClient | null {
  const apiKey = process.env.DEEPINFRA_API_KEY
  if (!apiKey) {
    console.warn("DEEPINFRA_API_KEY not found, optimized DeepInfra features will be disabled")
    return null
  }
  return new OptimizedDeepInfraClient(apiKey)
}
