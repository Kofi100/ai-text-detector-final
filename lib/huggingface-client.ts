/**
 * Hugging Face API Integration for AI Text Detection
 *
 * This module provides integration with Hugging Face models for enhanced AI detection.
 * It supports various model types including:
 * - RoBERTa-based AI detection models
 * - BERT-based classification models
 * - Custom fine-tuned models
 *
 * Environment Variables Required:
 * - HF_TOKEN: Your Hugging Face API token
 * - HF_ROBERTA_MODEL_ID: Model ID for RoBERTa-based detection (e.g., "roberta-base-openai-detector")
 * - HF_BERT_MODEL_ID: Model ID for BERT-based detection (e.g., "Hello-SimpleAI/chatgpt-detector-roberta")
 *
 * Usage:
 * ```typescript
 * const hfClient = createHuggingFaceClient()
 * const result = await hfClient.detectAIText("Your text here")
 * ```
 */

interface HuggingFaceResponse {
  label: string
  score: number
}

interface HuggingFaceDetectionResult {
  isAI: boolean
  confidence: number
  aiProbability: number
  modelUsed: string
  rawScores: HuggingFaceResponse[]
  processingTime: number
}

interface HuggingFaceModelConfig {
  modelId: string
  endpoint: string
  maxLength: number
  temperature?: number
  topK?: number
}

export class HuggingFaceClient {
  private token: string
  private baseUrl = "https://api-inference.huggingface.co/models"

  // Model configurations
  private models: Record<string, HuggingFaceModelConfig> = {
    roberta: {
      modelId: process.env.HF_ROBERTA_MODEL_ID || "roberta-base-openai-detector",
      endpoint: "text-classification",
      maxLength: 512,
    },
    bert: {
      modelId: process.env.HF_BERT_MODEL_ID || "Hello-SimpleAI/chatgpt-detector-roberta",
      endpoint: "text-classification",
      maxLength: 512,
    },
    // Add more models as needed
    custom: {
      modelId: process.env.HF_CUSTOM_MODEL_ID || "your-custom-model-id",
      endpoint: "text-classification",
      maxLength: 1024,
    },
  }

  constructor(token: string) {
    this.token = token
  }

  /**
   * Detect AI-generated text using Hugging Face models
   *
   * @param text - The text to analyze
   * @param modelType - Which model to use ('roberta', 'bert', 'custom')
   * @param options - Additional options for the request
   * @returns Promise<HuggingFaceDetectionResult>
   */
  async detectAIText(
    text: string,
    modelType: "roberta" | "bert" | "custom" = "roberta",
    options: {
      waitForModel?: boolean
      useCache?: boolean
      timeout?: number
    } = {},
  ): Promise<HuggingFaceDetectionResult> {
    const startTime = Date.now()

    try {
      const model = this.models[modelType]
      if (!model) {
        throw new Error(`Model type '${modelType}' not configured`)
      }

      // Truncate text if too long
      const truncatedText = this.truncateText(text, model.maxLength)

      const response = await this.makeRequest(model, truncatedText, options)
      const processingTime = Date.now() - startTime

      return this.parseDetectionResponse(response, model.modelId, processingTime)
    } catch (error) {
      console.error(`Hugging Face ${modelType} detection error:`, error)

      // Return fallback result
      return {
        isAI: false,
        confidence: 0.1,
        aiProbability: 0.5,
        modelUsed: `${modelType} (fallback)`,
        rawScores: [],
        processingTime: Date.now() - startTime,
      }
    }
  }

  /**
   * Run ensemble detection using multiple Hugging Face models
   *
   * @param text - The text to analyze
   * @param modelTypes - Array of model types to use
   * @returns Promise<HuggingFaceDetectionResult>
   */
  async detectAITextEnsemble(
    text: string,
    modelTypes: Array<"roberta" | "bert" | "custom"> = ["roberta", "bert"],
  ): Promise<HuggingFaceDetectionResult> {
    const startTime = Date.now()

    try {
      // Run all models in parallel
      const results = await Promise.all(modelTypes.map((modelType) => this.detectAIText(text, modelType)))

      // Combine results using weighted average
      const weights = this.getModelWeights(modelTypes)
      const combinedResult = this.combineEnsembleResults(results, weights)

      combinedResult.processingTime = Date.now() - startTime
      combinedResult.modelUsed = `Ensemble: ${modelTypes.join(", ")}`

      return combinedResult
    } catch (error) {
      console.error("Hugging Face ensemble detection error:", error)

      return {
        isAI: false,
        confidence: 0.1,
        aiProbability: 0.5,
        modelUsed: "Ensemble (fallback)",
        rawScores: [],
        processingTime: Date.now() - startTime,
      }
    }
  }

  /**
   * Get embeddings from Hugging Face models for feature extraction
   *
   * @param text - The text to get embeddings for
   * @param modelType - Which model to use for embeddings
   * @returns Promise<number[]>
   */
  async getTextEmbeddings(text: string, modelType = "sentence-transformers/all-MiniLM-L6-v2"): Promise<number[]> {
    try {
      const response = await fetch(`${this.baseUrl}/${modelType}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: text,
          options: {
            wait_for_model: true,
            use_cache: true,
          },
        }),
      })

      if (!response.ok) {
        throw new Error(`Hugging Face embeddings API error: ${response.status}`)
      }

      const embeddings = await response.json()
      return Array.isArray(embeddings) ? embeddings : []
    } catch (error) {
      console.error("Hugging Face embeddings error:", error)
      return []
    }
  }

  private async makeRequest(model: HuggingFaceModelConfig, text: string, options: any): Promise<HuggingFaceResponse[]> {
    const { waitForModel = true, useCache = true, timeout = 30000 } = options

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const response = await fetch(`${this.baseUrl}/${model.modelId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: text,
          options: {
            wait_for_model: waitForModel,
            use_cache: useCache,
          },
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`)
      }

      const result = await response.json()

      // Handle different response formats
      if (Array.isArray(result) && result.length > 0) {
        return Array.isArray(result[0]) ? result[0] : result
      }

      return []
    } catch (error) {
      clearTimeout(timeoutId)
      throw error
    }
  }

  private parseDetectionResponse(
    response: HuggingFaceResponse[],
    modelId: string,
    processingTime: number,
  ): HuggingFaceDetectionResult {
    if (!response || response.length === 0) {
      return {
        isAI: false,
        confidence: 0.1,
        aiProbability: 0.5,
        modelUsed: modelId,
        rawScores: [],
        processingTime,
      }
    }

    // Find AI-related labels (common patterns)
    const aiLabels = ["LABEL_1", "AI", "ARTIFICIAL", "GENERATED", "MACHINE"]
    const humanLabels = ["LABEL_0", "HUMAN", "REAL", "AUTHENTIC", "NATURAL"]

    let aiScore = 0
    let humanScore = 0
    let maxConfidence = 0

    for (const item of response) {
      const label = item.label.toUpperCase()
      const score = item.score

      maxConfidence = Math.max(maxConfidence, score)

      if (aiLabels.some((aiLabel) => label.includes(aiLabel))) {
        aiScore = Math.max(aiScore, score)
      } else if (humanLabels.some((humanLabel) => label.includes(humanLabel))) {
        humanScore = Math.max(humanScore, score)
      }
    }

    // If we have both scores, use them directly
    // Otherwise, assume the highest score is for AI detection
    const aiProbability =
      aiScore > 0 || humanScore > 0 ? aiScore / (aiScore + humanScore + 1e-10) : response[0]?.score || 0.5

    return {
      isAI: aiProbability > 0.5,
      confidence: maxConfidence,
      aiProbability,
      modelUsed: modelId,
      rawScores: response,
      processingTime,
    }
  }

  private combineEnsembleResults(results: HuggingFaceDetectionResult[], weights: number[]): HuggingFaceDetectionResult {
    if (results.length === 0) {
      throw new Error("No results to combine")
    }

    const totalWeight = weights.reduce((sum, w) => sum + w, 0)

    // Weighted average of probabilities
    const aiProbability =
      results.reduce((sum, result, i) => {
        return sum + result.aiProbability * weights[i]
      }, 0) / totalWeight

    // Weighted average of confidences
    const confidence =
      results.reduce((sum, result, i) => {
        return sum + result.confidence * weights[i]
      }, 0) / totalWeight

    // Combine raw scores
    const rawScores = results.flatMap((result) => result.rawScores)

    return {
      isAI: aiProbability > 0.5,
      confidence,
      aiProbability,
      modelUsed: "Ensemble",
      rawScores,
      processingTime: 0, // Will be set by caller
    }
  }

  private getModelWeights(modelTypes: string[]): number[] {
    // Define weights for different models based on their performance
    const modelWeights: Record<string, number> = {
      roberta: 0.4, // RoBERTa models are generally good
      bert: 0.35, // BERT models are reliable
      custom: 0.25, // Custom models may vary
    }

    return modelTypes.map((type) => modelWeights[type] || 0.33)
  }

  private truncateText(text: string, maxLength: number): string {
    // Simple word-boundary truncation
    if (text.length <= maxLength) {
      return text
    }

    const truncated = text.substring(0, maxLength)
    const lastSpace = truncated.lastIndexOf(" ")

    return lastSpace > maxLength * 0.8 ? truncated.substring(0, lastSpace) : truncated
  }

  /**
   * Test the connection to Hugging Face API
   *
   * @returns Promise<boolean>
   */
  async testConnection(): Promise<boolean> {
    try {
      const testText = "This is a test sentence to verify the API connection."
      await this.detectAIText(testText, "roberta")
      return true
    } catch (error) {
      console.error("Hugging Face connection test failed:", error)
      return false
    }
  }

  /**
   * Get available models and their status
   *
   * @returns Promise<Record<string, any>>
   */
  async getModelStatus(): Promise<Record<string, any>> {
    const status: Record<string, any> = {}

    for (const [key, model] of Object.entries(this.models)) {
      try {
        const response = await fetch(`${this.baseUrl}/${model.modelId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${this.token}`,
          },
        })

        status[key] = {
          modelId: model.modelId,
          available: response.ok,
          status: response.status,
        }
      } catch (error) {
        status[key] = {
          modelId: model.modelId,
          available: false,
          error: error instanceof Error ? error.message : "Unknown error",
        }
      }
    }

    return status
  }
}

/**
 * Create a Hugging Face client instance
 *
 * @returns HuggingFaceClient | null
 */
export function createHuggingFaceClient(): HuggingFaceClient | null {
  const token = process.env.HF_TOKEN

  if (!token) {
    console.warn("HF_TOKEN not found, Hugging Face features will be disabled")
    return null
  }

  return new HuggingFaceClient(token)
}

/**
 * Integration helper for existing ML pipeline
 *
 * This function shows how to integrate Hugging Face detection
 * into your existing enhanced ML pipeline.
 */
export async function integrateHuggingFaceDetection(
  text: string,
  hfClient: HuggingFaceClient | null,
): Promise<{
  hfPrediction: number
  hfConfidence: number
  hfModelUsed: string
  hfProcessingTime: number
}> {
  if (!hfClient) {
    return {
      hfPrediction: 0.5,
      hfConfidence: 0.1,
      hfModelUsed: "none (fallback)",
      hfProcessingTime: 0,
    }
  }

  try {
    // Use ensemble detection for best results
    const result = await hfClient.detectAITextEnsemble(text, ["roberta", "bert"])

    return {
      hfPrediction: result.aiProbability,
      hfConfidence: result.confidence,
      hfModelUsed: result.modelUsed,
      hfProcessingTime: result.processingTime,
    }
  } catch (error) {
    console.error("Hugging Face integration error:", error)

    return {
      hfPrediction: 0.5,
      hfConfidence: 0.1,
      hfModelUsed: "error (fallback)",
      hfProcessingTime: 0,
    }
  }
}
