import { createDeepInfraClient, type DeepInfraClient } from "./deepinfra-client"
import { createHuggingFaceClient, integrateHuggingFaceDetection, type HuggingFaceClient } from "./huggingface-client"
import { extractStylometricFeatures, extractLinguisticFeatures, extractSemanticFeatures } from "./ml-pipeline"

export interface EnhancedMLFeaturesWithHF {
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

  // 🔥 NEW: Hugging Face features
  huggingFace: {
    prediction: number
    confidence: number
    modelUsed: string
    processingTime: number
    rawScores: any[]
  }
}

export interface EnhancedPredictionWithHF {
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
  // 🔥 NEW: Hugging Face prediction component
  huggingFace: {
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
  features: EnhancedMLFeaturesWithHF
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
      huggingFace: string
    }
    apiUsage: {
      deepinfraTokens: number
      deepinfraCalls: number
      huggingFaceCalls: number
    }
  }
}

export class EnhancedMLPipelineWithHF {
  private deepinfraClient: DeepInfraClient | null
  private huggingFaceClient: HuggingFaceClient | null
  private traditionalModel: any

  constructor() {
    this.deepinfraClient = createDeepInfraClient()
    this.huggingFaceClient = createHuggingFaceClient()

    // Log initialization status
    console.log("Enhanced ML Pipeline with HF initialized:", {
      deepinfra: !!this.deepinfraClient,
      huggingface: !!this.huggingFaceClient,
    })
  }

  /**
   * 🔥 MAIN INTEGRATION POINT: Analyze text with all available models
   *
   * This method shows exactly where to integrate Hugging Face API
   * into your existing detection pipeline.
   */
  async analyzeText(text: string): Promise<EnhancedPredictionWithHF> {
    const startTime = Date.now()
    let deepinfraTokens = 0
    let deepinfraCalls = 0
    let huggingFaceCalls = 0

    try {
      // Extract traditional features (fast, no API calls)
      const stylometric = extractStylometricFeatures(text)
      const linguistic = extractLinguisticFeatures(text)
      const semantic = extractSemanticFeatures(text)

      // 🔥 INTEGRATION POINT 1: Run all API-based analyses in parallel
      const [perplexityResult, semanticsResult, patternsResult, huggingFaceResult] = await Promise.allSettled([
        // DeepInfra analyses
        this.deepinfraClient?.analyzePerplexity(text),
        this.deepinfraClient?.analyzeSemantics(text),
        this.deepinfraClient?.detectAIPatterns(text),

        // 🔥 NEW: Hugging Face analysis
        integrateHuggingFaceDetection(text, this.huggingFaceClient),
      ])

      // Process DeepInfra results with fallbacks
      let perplexity, llmSemantics, aiPatterns

      if (perplexityResult.status === "fulfilled" && perplexityResult.value) {
        const result = perplexityResult.value
        perplexity = {
          score: result.perplexity,
          averageLogProb: result.averageLogProb,
          entropy: result.entropy,
          burstiness: result.burstiness,
          repetitionPenalty: result.repetitionPenalty,
        }
        deepinfraCalls++
        deepinfraTokens += Math.ceil(text.length / 4)
      } else {
        perplexity = this.getFallbackPerplexity(text)
      }

      if (semanticsResult.status === "fulfilled" && semanticsResult.value) {
        llmSemantics = semanticsResult.value
        deepinfraCalls++
        deepinfraTokens += Math.ceil(text.length / 4)
      } else {
        llmSemantics = this.getFallbackSemantics(text)
      }

      if (patternsResult.status === "fulfilled" && patternsResult.value) {
        const result = patternsResult.value
        aiPatterns = {
          likelihood: result.aiLikelihood,
          confidence: result.confidence,
          patterns: result.patterns,
          reasoning: result.reasoning,
        }
        deepinfraCalls++
        deepinfraTokens += Math.ceil(text.length / 4)
      } else {
        aiPatterns = this.getFallbackPatterns(text)
      }

      // 🔥 INTEGRATION POINT 2: Process Hugging Face results
      let huggingFace
      if (huggingFaceResult.status === "fulfilled") {
        huggingFace = {
          prediction: huggingFaceResult.value.hfPrediction,
          confidence: huggingFaceResult.value.hfConfidence,
          modelUsed: huggingFaceResult.value.hfModelUsed,
          processingTime: huggingFaceResult.value.hfProcessingTime,
          rawScores: [], // Would contain actual HF raw scores
        }
        if (huggingFaceResult.value.hfModelUsed !== "none (fallback)") {
          huggingFaceCalls = 2 // Ensemble uses 2 models
        }
      } else {
        huggingFace = {
          prediction: 0.5,
          confidence: 0.1,
          modelUsed: "error (fallback)",
          processingTime: 0,
          rawScores: [],
        }
      }

      const features: EnhancedMLFeaturesWithHF = {
        stylometric,
        linguistic,
        semantic,
        perplexity,
        llmSemantics,
        aiPatterns,
        huggingFace, // 🔥 NEW: Include HF features
      }

      // 🔥 INTEGRATION POINT 3: Make predictions with all models
      const traditionalPrediction = this.predictWithTraditionalML(features)
      const llmPrediction = this.predictWithLLM(features)
      const hfPrediction = this.predictWithHuggingFace(features) // 🔥 NEW

      // 🔥 INTEGRATION POINT 4: Ensemble prediction with HF
      const ensemblePrediction = this.combineAllPredictions(traditionalPrediction, llmPrediction, hfPrediction)

      // Generate enhanced explanation
      const explanation = this.generateEnhancedExplanation(features, ensemblePrediction)

      const processingTime = Date.now() - startTime

      return {
        isAI: ensemblePrediction.prediction > 0.5,
        confidence: ensemblePrediction.confidence,
        aiProbability: ensemblePrediction.prediction,
        traditionalML: traditionalPrediction,
        llmAnalysis: llmPrediction,
        huggingFace: hfPrediction, // 🔥 NEW
        ensemble: {
          method: "weighted_average",
          weights: [traditionalPrediction.weight, llmPrediction.weight, hfPrediction.weight],
          componentScores: [traditionalPrediction.prediction, llmPrediction.prediction, hfPrediction.prediction],
        },
        features,
        explanation,
        metadata: {
          processingTime,
          modelVersions: {
            traditional: "1.0",
            llm: "deepinfra-v1",
            huggingFace: huggingFace.modelUsed, // 🔥 NEW
          },
          apiUsage: {
            deepinfraTokens,
            deepinfraCalls,
            huggingFaceCalls, // 🔥 NEW
          },
        },
      }
    } catch (error) {
      console.error("Enhanced ML analysis with HF failed:", error)
      throw new Error("Failed to analyze text with enhanced ML pipeline including Hugging Face")
    }
  }

  // 🔥 NEW: Hugging Face prediction method
  private predictWithHuggingFace(features: EnhancedMLFeaturesWithHF): {
    prediction: number
    confidence: number
    weight: number
  } {
    const { huggingFace } = features

    // Use HF prediction directly, but apply some smoothing
    const prediction = Math.min(0.95, Math.max(0.05, huggingFace.prediction))
    const confidence = huggingFace.confidence

    return {
      prediction,
      confidence,
      weight: 0.3, // 🔥 HF gets 30% weight in ensemble
    }
  }

  // 🔥 UPDATED: Combine all three prediction sources
  private combineAllPredictions(
    traditional: { prediction: number; confidence: number; weight: number },
    llm: { prediction: number; confidence: number; weight: number },
    hf: { prediction: number; confidence: number; weight: number },
  ): { prediction: number; confidence: number } {
    // Adjust weights to sum to 1.0
    const totalWeight = traditional.weight + llm.weight + hf.weight
    const normalizedWeights = {
      traditional: traditional.weight / totalWeight,
      llm: llm.weight / totalWeight,
      hf: hf.weight / totalWeight,
    }

    // Weighted average prediction
    const prediction =
      traditional.prediction * normalizedWeights.traditional +
      llm.prediction * normalizedWeights.llm +
      hf.prediction * normalizedWeights.hf

    // Weighted average confidence
    const confidence =
      traditional.confidence * normalizedWeights.traditional +
      llm.confidence * normalizedWeights.llm +
      hf.confidence * normalizedWeights.hf

    return { prediction, confidence }
  }

  // 🔥 UPDATED: Enhanced explanation with HF insights
  private generateEnhancedExplanation(
    features: EnhancedMLFeaturesWithHF,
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

    // Traditional indicators
    if (features.perplexity.score < 30) {
      primaryIndicators.push("Low perplexity suggests AI generation")
    } else if (features.perplexity.score > 80) {
      primaryIndicators.push("High perplexity suggests human writing")
    }

    if (features.aiPatterns.likelihood > 0.7) {
      primaryIndicators.push("Strong AI patterns detected by LLM analysis")
      supportingEvidence.push(...features.aiPatterns.patterns)
    }

    // 🔥 NEW: Hugging Face indicators
    if (features.huggingFace.prediction > 0.8) {
      primaryIndicators.push("Hugging Face models strongly indicate AI generation")
    } else if (features.huggingFace.prediction < 0.2) {
      primaryIndicators.push("Hugging Face models strongly indicate human writing")
    }

    if (features.huggingFace.confidence > 0.9) {
      supportingEvidence.push(`High confidence from ${features.huggingFace.modelUsed}`)
    }

    // Traditional supporting evidence
    if (features.stylometric.typeTokenRatio < 0.4) {
      supportingEvidence.push("Low vocabulary diversity")
    }

    if (features.linguistic.functionWordRatio > 0.15) {
      supportingEvidence.push("High function word usage")
    }

    // 🔥 UPDATED: Feature importance with HF
    const featureImportance = [
      {
        category: "Hugging Face Models",
        importance: 0.3,
        contribution: (features.huggingFace.prediction - 0.5) * 0.3,
      },
      {
        category: "Perplexity Analysis",
        importance: 0.2,
        contribution: (features.perplexity.score < 50 ? 1 : -1) * 0.2,
      },
      {
        category: "AI Pattern Detection",
        importance: 0.15,
        contribution: features.aiPatterns.likelihood * 0.15,
      },
      {
        category: "Stylometric Features",
        importance: 0.15,
        contribution: (features.stylometric.typeTokenRatio < 0.5 ? 1 : -1) * 0.15,
      },
      {
        category: "Semantic Analysis",
        importance: 0.1,
        contribution: features.llmSemantics.coherenceScore * 0.1,
      },
      {
        category: "Linguistic Patterns",
        importance: 0.1,
        contribution: (features.linguistic.functionWordRatio > 0.12 ? 1 : -1) * 0.1,
      },
    ]

    const reasoning = `This text is classified as ${prediction.prediction > 0.5 ? "AI-generated" : "human-written"} with ${(prediction.confidence * 100).toFixed(1)}% confidence. The analysis combines traditional machine learning, advanced language model evaluation, and specialized Hugging Face AI detection models. ${features.huggingFace.modelUsed !== "none (fallback)" ? `Hugging Face analysis using ${features.huggingFace.modelUsed} contributed significantly to this assessment.` : ""} ${features.aiPatterns.reasoning}`

    return {
      primaryIndicators,
      supportingEvidence,
      reasoning,
      featureImportance,
    }
  }

  // Existing methods (unchanged)
  private predictWithTraditionalML(features: EnhancedMLFeaturesWithHF): {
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
      weight: 0.4, // 🔥 UPDATED: Reduced from 0.6 to make room for HF
    }
  }

  private predictWithLLM(features: EnhancedMLFeaturesWithHF): {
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
      weight: 0.3, // 🔥 UPDATED: Reduced from 0.4 to make room for HF
    }
  }

  // Fallback methods (unchanged)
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

  /**
   * 🔥 UTILITY: Test all integrations
   */
  async testAllIntegrations(): Promise<{
    deepinfra: boolean
    huggingface: boolean
    overall: boolean
  }> {
    const testText = "This is a test sentence to verify all API integrations are working correctly."

    try {
      const result = await this.analyzeText(testText)

      return {
        deepinfra: result.metadata.apiUsage.deepinfraCalls > 0,
        huggingface: result.metadata.apiUsage.huggingFaceCalls > 0,
        overall: true,
      }
    } catch (error) {
      console.error("Integration test failed:", error)
      return {
        deepinfra: false,
        huggingface: false,
        overall: false,
      }
    }
  }
}

export const enhancedMLPipelineWithHF = new EnhancedMLPipelineWithHF()
