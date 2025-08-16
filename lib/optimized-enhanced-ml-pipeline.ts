import { createOptimizedDeepInfraClient, type OptimizedDeepInfraClient } from "./optimized-deepinfra-client"
import { extractStylometricFeatures, extractLinguisticFeatures, extractSemanticFeatures } from "./ml-pipeline"
import { enhancedResultsCache } from "./cache-manager"
import type { EnhancedMLFeatures, EnhancedPrediction } from "./enhanced-ml-pipeline"

export class OptimizedEnhancedMLPipeline {
  private optimizedDeepinfraClient: OptimizedDeepInfraClient | null
  private traditionalModel: any

  constructor() {
    this.optimizedDeepinfraClient = createOptimizedDeepInfraClient()
  }

  async analyzeText(
    text: string,
    options: {
      enableCaching?: boolean
      enableBatching?: boolean
      priority?: number
      similarityThreshold?: number
    } = {},
  ): Promise<EnhancedPrediction> {
    const startTime = Date.now()
    const { enableCaching = true, enableBatching = true, priority = 0, similarityThreshold = 0.85 } = options

    // Check cache for complete analysis first
    let cacheKey = ""
    if (enableCaching) {
      cacheKey = enhancedResultsCache.generateKey(text, options)
      const cachedResult = enhancedResultsCache.get(cacheKey)
      if (cachedResult) {
        // Update processing time to reflect cache hit
        cachedResult.metadata.processingTime = Date.now() - startTime
        cachedResult.metadata.fromCache = true
        return cachedResult
      }
    }

    let deepinfraTokens = 0
    let deepinfraCalls = 0

    try {
      // Extract traditional features (always fast, no caching needed)
      const stylometric = extractStylometricFeatures(text)
      const linguistic = extractLinguisticFeatures(text)
      const semantic = extractSemanticFeatures(text)

      // Extract LLM-based features with optimization
      let perplexity, llmSemantics, aiPatterns

      if (this.optimizedDeepinfraClient) {
        try {
          const analysisOptions = {
            enableCaching,
            enableBatching,
            priority,
            similarityThreshold,
          }

          // Run optimized LLM analyses in parallel
          const [perplexityResult, semanticsResult, patternsResult] = await Promise.all([
            this.optimizedDeepinfraClient.optimizedAnalyzePerplexity(text, undefined, analysisOptions),
            this.optimizedDeepinfraClient.optimizedAnalyzeSemantics(text, undefined, analysisOptions),
            this.optimizedDeepinfraClient.optimizedDetectAIPatterns(text, undefined, analysisOptions),
          ])

          perplexity = {
            score: perplexityResult.perplexity,
            averageLogProb: perplexityResult.averageLogProb,
            entropy: perplexityResult.entropy,
            burstiness: perplexityResult.burstiness,
            repetitionPenalty: perplexityResult.repetitionPenalty,
          }

          llmSemantics = semanticsResult

          aiPatterns = {
            likelihood: patternsResult.aiLikelihood,
            confidence: patternsResult.confidence,
            patterns: patternsResult.patterns,
            reasoning: patternsResult.reasoning,
          }

          deepinfraCalls = 3
          deepinfraTokens = Math.ceil(text.length / 4) * 3
        } catch (error) {
          console.error("Optimized LLM analysis failed, using fallbacks:", error)
          perplexity = this.getFallbackPerplexity(text)
          llmSemantics = this.getFallbackSemantics(text)
          aiPatterns = this.getFallbackPatterns(text)
        }
      } else {
        perplexity = this.getFallbackPerplexity(text)
        llmSemantics = this.getFallbackSemantics(text)
        aiPatterns = this.getFallbackPatterns(text)
      }

      const features: EnhancedMLFeatures = {
        stylometric,
        linguistic,
        semantic,
        perplexity,
        llmSemantics,
        aiPatterns,
      }

      // Make predictions
      const traditionalPrediction = this.predictWithTraditionalML(features)
      const llmPrediction = this.predictWithLLM(features)
      const ensemblePrediction = this.combinePredictions(traditionalPrediction, llmPrediction)

      // Generate explanation
      const explanation = this.generateExplanation(features, ensemblePrediction)

      const processingTime = Date.now() - startTime

      const result: EnhancedPrediction = {
        isAI: ensemblePrediction.prediction > 0.5,
        confidence: ensemblePrediction.confidence,
        aiProbability: ensemblePrediction.prediction,
        traditionalML: traditionalPrediction,
        llmAnalysis: llmPrediction,
        ensemble: {
          method: "weighted_average",
          weights: [traditionalPrediction.weight, llmPrediction.weight],
          componentScores: [traditionalPrediction.prediction, llmPrediction.prediction],
        },
        features,
        explanation,
        metadata: {
          processingTime,
          modelVersions: {
            traditional: "1.0",
            llm: "optimized-deepinfra-v1",
          },
          apiUsage: {
            deepinfraTokens,
            deepinfraCalls,
          },
          optimization: {
            cachingEnabled: enableCaching,
            batchingEnabled: enableBatching,
            fromCache: false,
          },
        },
      }

      // Cache the complete result
      if (enableCaching) {
        const estimatedCost = deepinfraTokens * 0.000002
        enhancedResultsCache.set(cacheKey, result, estimatedCost)
      }

      return result
    } catch (error) {
      console.error("Optimized enhanced ML analysis failed:", error)
      throw new Error("Failed to analyze text with optimized enhanced ML pipeline")
    }
  }

  async analyzeBatch(
    texts: string[],
    options: {
      enableCaching?: boolean
      enableBatching?: boolean
      priority?: number
      similarityThreshold?: number
    } = {},
  ): Promise<EnhancedPrediction[]> {
    const batchOptions = { ...options, enableBatching: true }

    // Process all texts with high priority for batching
    const results = await Promise.all(
      texts.map((text, index) => this.analyzeText(text, { ...batchOptions, priority: texts.length - index })),
    )

    return results
  }

  getCostOptimizationStats() {
    if (!this.optimizedDeepinfraClient) {
      return {
        error: "Optimized DeepInfra client not available",
        caching: { enabled: false },
        batching: { enabled: false },
      }
    }

    const analytics = this.optimizedDeepinfraClient.getCostAnalytics()
    const batchingStats = this.optimizedDeepinfraClient.getBatchingStats()

    return {
      ...analytics,
      recommendations: this.generateOptimizationRecommendations(analytics),
      cacheManagement: {
        canClearCaches: true,
        totalCacheSize:
          analytics.caching.perplexity.totalEntries +
          analytics.caching.semantics.totalEntries +
          analytics.caching.patterns.totalEntries,
        memoryUsage:
          analytics.caching.perplexity.memoryUsage +
          analytics.caching.semantics.memoryUsage +
          analytics.caching.patterns.memoryUsage,
      },
    }
  }

  clearOptimizationCaches(): void {
    if (this.optimizedDeepinfraClient) {
      this.optimizedDeepinfraClient.clearCaches()
    }
    enhancedResultsCache.clear()
  }

  private generateOptimizationRecommendations(analytics: any): string[] {
    const recommendations: string[] = []

    if (analytics.optimization.cacheHitRate < 0.3) {
      recommendations.push("Consider increasing cache TTL or similarity threshold to improve hit rate")
    }

    if (analytics.optimization.averageBatchEfficiency < 0.5) {
      recommendations.push("Increase batch wait time or batch size to improve batching efficiency")
    }

    if (analytics.costTracker.estimatedCost > 10) {
      recommendations.push("High API usage detected - consider implementing request throttling")
    }

    if (analytics.caching.perplexity.hitRate > 0.8) {
      recommendations.push("Excellent cache performance - consider reducing cache size to save memory")
    }

    return recommendations
  }

  // Fallback methods (same as original)
  private getFallbackPerplexity(text: string) {
    const words = text.split(/\s+/)
    const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size
    const repetitionRate = 1 - uniqueWords / words.length

    return {
      score: 50 + repetitionRate * 30,
      averageLogProb: -3.5,
      entropy: 4.0 - repetitionRate,
      burstiness: repetitionRate,
      repetitionPenalty: 1 - repetitionRate,
    }
  }

  private getFallbackSemantics(text: string) {
    return {
      coherenceScore: 0.6,
      topicConsistency: 0.5,
      semanticDensity: 0.7,
      abstractionLevel: 0.5,
      formalityScore: 0.6,
    }
  }

  private getFallbackPatterns(text: string) {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
    const avgSentenceLength = sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / sentences.length

    const formalWords = ["therefore", "however", "furthermore", "consequently"]
    const formalCount = formalWords.reduce(
      (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
      0,
    )

    const likelihood = Math.min(
      1,
      (avgSentenceLength > 20 ? 0.3 : 0) + (formalCount > 2 ? 0.4 : 0) + (sentences.length > 5 ? 0.3 : 0),
    )

    return {
      likelihood,
      confidence: 0.4,
      patterns: ["Heuristic-based analysis"],
      reasoning: "Fallback analysis using simple heuristics",
    }
  }

  private predictWithTraditionalML(features: EnhancedMLFeatures): {
    prediction: number
    confidence: number
    weight: number
  } {
    const featureVector = [
      ...Object.values(features.stylometric),
      ...Object.values(features.linguistic),
      ...Object.values(features.semantic),
    ]

    const weights = [
      0.15, -0.23, 0.31, 0.08, -0.12, 0.19, 0.07, -0.25, 0.33, 0.11, -0.18, 0.22, 0.09, -0.14, 0.27, 0.05, -0.21, 0.16,
      0.13, -0.09, 0.24, 0.06, -0.17,
    ]
    const bias = 0.02

    let logit = bias
    for (let i = 0; i < Math.min(featureVector.length, weights.length); i++) {
      logit += weights[i] * featureVector[i]
    }

    const prediction = 1 / (1 + Math.exp(-logit))
    const confidence = Math.abs(prediction - 0.5) * 2

    return {
      prediction,
      confidence,
      weight: 0.6,
    }
  }

  private predictWithLLM(features: EnhancedMLFeatures): {
    prediction: number
    confidence: number
    weight: number
  } {
    const { perplexity, llmSemantics, aiPatterns } = features

    let llmScore = 0

    const normalizedPerplexity = Math.min(1, Math.max(0, (100 - perplexity.score) / 100))
    llmScore += normalizedPerplexity * 0.3

    const semanticScore =
      (llmSemantics.coherenceScore + llmSemantics.topicConsistency + llmSemantics.formalityScore) / 3
    llmScore += semanticScore * 0.3

    llmScore += aiPatterns.likelihood * 0.4

    const prediction = Math.min(1, Math.max(0, llmScore))
    const confidence = aiPatterns.confidence

    return {
      prediction,
      confidence,
      weight: 0.4,
    }
  }

  private combinePredictions(
    traditional: { prediction: number; confidence: number; weight: number },
    llm: { prediction: number; confidence: number; weight: number },
  ): { prediction: number; confidence: number } {
    const totalWeight = traditional.weight + llm.weight
    const prediction = (traditional.prediction * traditional.weight + llm.prediction * llm.weight) / totalWeight
    const confidence = (traditional.confidence * traditional.weight + llm.confidence * llm.weight) / totalWeight

    return { prediction, confidence }
  }

  private generateExplanation(
    features: EnhancedMLFeatures,
    prediction: { prediction: number; confidence: number },
  ): {
    primaryIndicators: string[]
    supportingEvidence: string[]
    reasoning: string
    featureImportance: Array<{
      category: string
      importance: number
      contribution: number
    }>
  } {
    const primaryIndicators: string[] = []
    const supportingEvidence: string[] = []

    if (features.perplexity.score < 30) {
      primaryIndicators.push("Low perplexity suggests AI generation")
    } else if (features.perplexity.score > 80) {
      primaryIndicators.push("High perplexity suggests human writing")
    }

    if (features.aiPatterns.likelihood > 0.7) {
      primaryIndicators.push("Strong AI patterns detected")
      supportingEvidence.push(...features.aiPatterns.patterns)
    }

    if (features.stylometric.typeTokenRatio < 0.4) {
      supportingEvidence.push("Low vocabulary diversity")
    }

    if (features.linguistic.functionWordRatio > 0.15) {
      supportingEvidence.push("High function word usage")
    }

    const featureImportance = [
      {
        category: "Perplexity Analysis",
        importance: 0.25,
        contribution: (features.perplexity.score < 50 ? 1 : -1) * 0.25,
      },
      {
        category: "AI Pattern Detection",
        importance: 0.2,
        contribution: features.aiPatterns.likelihood * 0.2,
      },
      {
        category: "Stylometric Features",
        importance: 0.2,
        contribution: (features.stylometric.typeTokenRatio < 0.5 ? 1 : -1) * 0.2,
      },
      {
        category: "Semantic Analysis",
        importance: 0.15,
        contribution: features.llmSemantics.coherenceScore * 0.15,
      },
      {
        category: "Linguistic Patterns",
        importance: 0.2,
        contribution: (features.linguistic.functionWordRatio > 0.12 ? 1 : -1) * 0.2,
      },
    ]

    const reasoning = `This text is classified as ${prediction.prediction > 0.5 ? "AI-generated" : "human-written"} with ${(prediction.confidence * 100).toFixed(1)}% confidence. ${features.aiPatterns.reasoning} The analysis uses optimized caching and batching to reduce API costs while maintaining accuracy.`

    return {
      primaryIndicators,
      supportingEvidence,
      reasoning,
      featureImportance,
    }
  }
}

export const optimizedEnhancedMLPipeline = new OptimizedEnhancedMLPipeline()
