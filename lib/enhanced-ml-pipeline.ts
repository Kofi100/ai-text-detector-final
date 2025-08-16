import { createDeepInfraClient, type DeepInfraClient } from "./deepinfra-client"
import { extractStylometricFeatures, extractLinguisticFeatures, extractSemanticFeatures } from "./ml-pipeline"

export interface EnhancedMLFeatures {
  // Traditional features
  stylometric: ReturnType<typeof extractStylometricFeatures>
  linguistic: ReturnType<typeof extractLinguisticFeatures>
  semantic: ReturnType<typeof extractSemanticFeatures>

  // LLM-based features
  perplexity: {
    score: number
    averageLogProb: number
    entropy: number
    burstiness: number
    repetitionPenalty: number
  }
  llmSemantics: {
    coherenceScore: number
    topicConsistency: number
    semanticDensity: number
    abstractionLevel: number
    formalityScore: number
  }
  aiPatterns: {
    likelihood: number
    confidence: number
    patterns: string[]
    reasoning: string
  }
}

export interface EnhancedPrediction {
  // Final prediction
  isAI: boolean
  confidence: number
  aiProbability: number

  // Component predictions
  traditionalML: {
    prediction: number
    confidence: number
    weight: number
  }
  llmAnalysis: {
    prediction: number
    confidence: number
    weight: number
  }
  ensemble: {
    method: "weighted_average" | "voting" | "stacking"
    weights: number[]
    componentScores: number[]
  }

  // Detailed analysis
  features: EnhancedMLFeatures
  explanation: {
    primaryIndicators: string[]
    supportingEvidence: string[]
    reasoning: string
    featureImportance: Array<{
      category: string
      importance: number
      contribution: number
    }>
  }

  // Metadata
  metadata: {
    processingTime: number
    modelVersions: {
      traditional: string
      llm: string
    }
    apiUsage: {
      deepinfraTokens: number
      deepinfraCalls: number
    }
  }
}

export class EnhancedMLPipeline {
  private deepinfraClient: DeepInfraClient | null
  private traditionalModel: any // Your existing ML model

  constructor() {
    this.deepinfraClient = createDeepInfraClient()
  }

  async analyzeText(text: string): Promise<EnhancedPrediction> {
    const startTime = Date.now()
    let deepinfraTokens = 0
    let deepinfraCalls = 0

    try {
      // Extract traditional features
      const stylometric = extractStylometricFeatures(text)
      const linguistic = extractLinguisticFeatures(text)
      const semantic = extractSemanticFeatures(text)

      // Extract LLM-based features (if available)
      let perplexity, llmSemantics, aiPatterns

      if (this.deepinfraClient) {
        try {
          // Run LLM analyses in parallel
          const [perplexityResult, semanticsResult, patternsResult] = await Promise.all([
            this.deepinfraClient.analyzePerplexity(text),
            this.deepinfraClient.analyzeSemantics(text),
            this.deepinfraClient.detectAIPatterns(text),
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
          deepinfraTokens = Math.ceil(text.length / 4) * 3 // Rough estimate
        } catch (error) {
          console.error("LLM analysis failed, using fallbacks:", error)
          // Use fallback values
          perplexity = this.getFallbackPerplexity(text)
          llmSemantics = this.getFallbackSemantics(text)
          aiPatterns = this.getFallbackPatterns(text)
        }
      } else {
        // Use fallback values when DeepInfra is not available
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

      // Make predictions using different approaches
      const traditionalPrediction = this.predictWithTraditionalML(features)
      const llmPrediction = this.predictWithLLM(features)

      // Ensemble prediction
      const ensemblePrediction = this.combinepredictions(traditionalPrediction, llmPrediction)

      // Generate explanation
      const explanation = this.generateExplanation(features, ensemblePrediction)

      const processingTime = Date.now() - startTime

      return {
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
            llm: "deepinfra-v1",
          },
          apiUsage: {
            deepinfraTokens,
            deepinfraCalls,
          },
        },
      }
    } catch (error) {
      console.error("Enhanced ML analysis failed:", error)
      throw new Error("Failed to analyze text with enhanced ML pipeline")
    }
  }

  private predictWithTraditionalML(features: EnhancedMLFeatures): {
    prediction: number
    confidence: number
    weight: number
  } {
    // Convert features to numerical array
    const featureVector = [
      ...Object.values(features.stylometric),
      ...Object.values(features.linguistic),
      ...Object.values(features.semantic),
    ]

    // Use your existing ML model (simplified logistic regression for demo)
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
      weight: 0.6, // Traditional ML gets 60% weight
    }
  }

  private predictWithLLM(features: EnhancedMLFeatures): {
    prediction: number
    confidence: number
    weight: number
  } {
    const { perplexity, llmSemantics, aiPatterns } = features

    // Combine LLM-based features
    let llmScore = 0

    // Perplexity contribution (lower perplexity = more AI-like)
    const normalizedPerplexity = Math.min(1, Math.max(0, (100 - perplexity.score) / 100))
    llmScore += normalizedPerplexity * 0.3

    // Semantic analysis contribution
    const semanticScore =
      (llmSemantics.coherenceScore + llmSemantics.topicConsistency + llmSemantics.formalityScore) / 3
    llmScore += semanticScore * 0.3

    // AI patterns contribution
    llmScore += aiPatterns.likelihood * 0.4

    const prediction = Math.min(1, Math.max(0, llmScore))
    const confidence = aiPatterns.confidence

    return {
      prediction,
      confidence,
      weight: 0.4, // LLM analysis gets 40% weight
    }
  }

  private combinepredictions(
    traditional: { prediction: number; confidence: number; weight: number },
    llm: { prediction: number; confidence: number; weight: number },
  ): { prediction: number; confidence: number } {
    // Weighted average
    const totalWeight = traditional.weight + llm.weight
    const prediction = (traditional.prediction * traditional.weight + llm.prediction * llm.weight) / totalWeight

    // Combined confidence (weighted by individual confidences)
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

    // Analyze key indicators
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

    // Feature importance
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

    const reasoning = `This text is classified as ${prediction.prediction > 0.5 ? "AI-generated" : "human-written"} with ${(prediction.confidence * 100).toFixed(1)}% confidence. ${features.aiPatterns.reasoning} The analysis combines traditional machine learning features with advanced language model evaluation for enhanced accuracy.`

    return {
      primaryIndicators,
      supportingEvidence,
      reasoning,
      featureImportance,
    }
  }

  private getFallbackPerplexity(text: string) {
    // Simple fallback perplexity calculation
    const words = text.split(/\s+/)
    const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size
    const repetitionRate = 1 - uniqueWords / words.length

    return {
      score: 50 + repetitionRate * 30, // Higher repetition = lower perplexity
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
    // Simple heuristic-based AI detection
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
}

export const enhancedMLPipeline = new EnhancedMLPipeline()
