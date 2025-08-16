interface DeepInfraResponse {
  choices: Array<{
    text: string
    logprobs?: {
      tokens: string[]
      token_logprobs: number[]
    }
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

interface PerplexityAnalysis {
  perplexity: number
  averageLogProb: number
  tokenCount: number
  entropy: number
  burstiness: number
  repetitionPenalty: number
}

interface SemanticAnalysis {
  coherenceScore: number
  topicConsistency: number
  semanticDensity: number
  abstractionLevel: number
  formalityScore: number
}

export class DeepInfraClient {
  private apiKey: string
  private baseUrl = "https://api.deepinfra.com/v1/inference"

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async analyzePerplexity(text: string, model = "meta-llama/Llama-2-70b-chat-hf"): Promise<PerplexityAnalysis> {
    try {
      // Split text into chunks for analysis
      const chunks = this.splitTextIntoChunks(text, 512)
      const analyses: PerplexityAnalysis[] = []

      for (const chunk of chunks) {
        const response = await this.makeRequest(model, {
          input: chunk,
          max_new_tokens: 1,
          temperature: 0.1,
          return_logprobs: true,
          echo: true,
        })

        if (response.choices[0]?.logprobs) {
          const analysis = this.calculatePerplexityMetrics(response.choices[0].logprobs)
          analyses.push(analysis)
        }
      }

      // Aggregate results
      return this.aggregatePerplexityAnalyses(analyses)
    } catch (error) {
      console.error("DeepInfra perplexity analysis error:", error)
      // Return fallback values
      return {
        perplexity: 50.0,
        averageLogProb: -3.5,
        tokenCount: text.split(/\s+/).length,
        entropy: 4.0,
        burstiness: 0.5,
        repetitionPenalty: 1.0,
      }
    }
  }

  async analyzeSemantics(text: string, model = "microsoft/DialoGPT-large"): Promise<SemanticAnalysis> {
    try {
      // Use the model to analyze semantic properties
      const prompts = [
        `Analyze the coherence of this text on a scale of 0-1: "${text.slice(0, 500)}"`,
        `Rate the topic consistency of this text on a scale of 0-1: "${text.slice(0, 500)}"`,
        `Evaluate the semantic density of this text on a scale of 0-1: "${text.slice(0, 500)}"`,
      ]

      const responses = await Promise.all(
        prompts.map((prompt) =>
          this.makeRequest(model, {
            input: prompt,
            max_new_tokens: 50,
            temperature: 0.3,
          }),
        ),
      )

      return {
        coherenceScore: this.extractScoreFromResponse(responses[0]),
        topicConsistency: this.extractScoreFromResponse(responses[1]),
        semanticDensity: this.extractScoreFromResponse(responses[2]),
        abstractionLevel: this.calculateAbstractionLevel(text),
        formalityScore: this.calculateFormalityScore(text),
      }
    } catch (error) {
      console.error("DeepInfra semantic analysis error:", error)
      // Return fallback values based on simple heuristics
      return {
        coherenceScore: this.simpleCoherenceScore(text),
        topicConsistency: this.simpleTopicConsistency(text),
        semanticDensity: this.simpleSemanticDensity(text),
        abstractionLevel: this.calculateAbstractionLevel(text),
        formalityScore: this.calculateFormalityScore(text),
      }
    }
  }

  async detectAIPatterns(
    text: string,
    model = "meta-llama/Llama-2-13b-chat-hf",
  ): Promise<{
    aiLikelihood: number
    confidence: number
    patterns: string[]
    reasoning: string
  }> {
    try {
      const prompt = `Analyze this text and determine if it was written by AI or human. Consider patterns like:
- Repetitive sentence structures
- Overly formal language
- Lack of personal experience
- Generic responses
- Perfect grammar without natural errors

Text: "${text.slice(0, 800)}"

Respond with a score from 0-100 (0=definitely human, 100=definitely AI) and explain your reasoning.`

      const response = await this.makeRequest(model, {
        input: prompt,
        max_new_tokens: 200,
        temperature: 0.2,
      })

      const responseText = response.choices[0]?.text || ""
      const aiLikelihood = this.extractAIScore(responseText)
      const patterns = this.extractPatterns(responseText)
      const reasoning = this.extractReasoning(responseText)

      return {
        aiLikelihood: aiLikelihood / 100, // Convert to 0-1 scale
        confidence: Math.min(0.9, Math.abs(aiLikelihood - 50) / 50), // Higher confidence for extreme scores
        patterns,
        reasoning,
      }
    } catch (error) {
      console.error("DeepInfra AI pattern detection error:", error)
      // Return fallback analysis
      return {
        aiLikelihood: 0.5,
        confidence: 0.3,
        patterns: ["Unable to analyze patterns"],
        reasoning: "Analysis unavailable - using fallback detection",
      }
    }
  }

  private async makeRequest(model: string, params: any): Promise<DeepInfraResponse> {
    const response = await fetch(`${this.baseUrl}/${model}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error(`DeepInfra API error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  private splitTextIntoChunks(text: string, maxTokens: number): string[] {
    const words = text.split(/\s+/)
    const chunks: string[] = []
    let currentChunk: string[] = []
    let currentLength = 0

    for (const word of words) {
      const wordLength = Math.ceil(word.length / 4) // Rough token estimation
      if (currentLength + wordLength > maxTokens && currentChunk.length > 0) {
        chunks.push(currentChunk.join(" "))
        currentChunk = [word]
        currentLength = wordLength
      } else {
        currentChunk.push(word)
        currentLength += wordLength
      }
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk.join(" "))
    }

    return chunks
  }

  private calculatePerplexityMetrics(logprobs: { tokens: string[]; token_logprobs: number[] }): PerplexityAnalysis {
    const { tokens, token_logprobs } = logprobs
    const validLogProbs = token_logprobs.filter((lp) => lp !== null && !isNaN(lp))

    if (validLogProbs.length === 0) {
      return {
        perplexity: 50.0,
        averageLogProb: -3.5,
        tokenCount: tokens.length,
        entropy: 4.0,
        burstiness: 0.5,
        repetitionPenalty: 1.0,
      }
    }

    const averageLogProb = validLogProbs.reduce((sum, lp) => sum + lp, 0) / validLogProbs.length
    const perplexity = Math.exp(-averageLogProb)

    // Calculate entropy
    const probs = validLogProbs.map((lp) => Math.exp(lp))
    const entropy = -probs.reduce((sum, p) => sum + p * Math.log2(p + 1e-10), 0)

    // Calculate burstiness (variance in log probabilities)
    const variance = validLogProbs.reduce((sum, lp) => sum + Math.pow(lp - averageLogProb, 2), 0) / validLogProbs.length
    const burstiness = Math.sqrt(variance) / Math.abs(averageLogProb)

    // Calculate repetition penalty based on token diversity
    const uniqueTokens = new Set(tokens).size
    const repetitionPenalty = uniqueTokens / tokens.length

    return {
      perplexity: Math.min(perplexity, 1000), // Cap at reasonable value
      averageLogProb,
      tokenCount: tokens.length,
      entropy,
      burstiness: Math.min(burstiness, 2.0), // Cap burstiness
      repetitionPenalty,
    }
  }

  private aggregatePerplexityAnalyses(analyses: PerplexityAnalysis[]): PerplexityAnalysis {
    if (analyses.length === 0) {
      return {
        perplexity: 50.0,
        averageLogProb: -3.5,
        tokenCount: 0,
        entropy: 4.0,
        burstiness: 0.5,
        repetitionPenalty: 1.0,
      }
    }

    const totalTokens = analyses.reduce((sum, a) => sum + a.tokenCount, 0)

    return {
      perplexity: analyses.reduce((sum, a) => sum + a.perplexity * a.tokenCount, 0) / totalTokens,
      averageLogProb: analyses.reduce((sum, a) => sum + a.averageLogProb * a.tokenCount, 0) / totalTokens,
      tokenCount: totalTokens,
      entropy: analyses.reduce((sum, a) => sum + a.entropy * a.tokenCount, 0) / totalTokens,
      burstiness: analyses.reduce((sum, a) => sum + a.burstiness * a.tokenCount, 0) / totalTokens,
      repetitionPenalty: analyses.reduce((sum, a) => sum + a.repetitionPenalty * a.tokenCount, 0) / totalTokens,
    }
  }

  private extractScoreFromResponse(response: DeepInfraResponse): number {
    const text = response.choices[0]?.text || ""
    const scoreMatch = text.match(/(\d+(?:\.\d+)?)/g)
    if (scoreMatch) {
      const score = Number.parseFloat(scoreMatch[0])
      return Math.min(1.0, Math.max(0.0, score > 1 ? score / 100 : score))
    }
    return 0.5 // Default fallback
  }

  private extractAIScore(text: string): number {
    const scoreMatches = text.match(/(\d+)(?:\s*\/\s*100|\s*%|\s*out\s+of\s+100)/gi)
    if (scoreMatches) {
      const score = Number.parseInt(scoreMatches[0].match(/\d+/)?.[0] || "50")
      return Math.min(100, Math.max(0, score))
    }

    // Look for other score patterns
    const altMatches = text.match(/score[:\s]*(\d+(?:\.\d+)?)/gi)
    if (altMatches) {
      const score = Number.parseFloat(altMatches[0].match(/(\d+(?:\.\d+)?)/)?.[0] || "50")
      return Math.min(100, Math.max(0, score > 1 ? score : score * 100))
    }

    return 50 // Default fallback
  }

  private extractPatterns(text: string): string[] {
    const patterns: string[] = []
    const lowerText = text.toLowerCase()

    if (lowerText.includes("repetitive")) patterns.push("Repetitive structures")
    if (lowerText.includes("formal")) patterns.push("Overly formal language")
    if (lowerText.includes("generic")) patterns.push("Generic responses")
    if (lowerText.includes("perfect grammar")) patterns.push("Perfect grammar")
    if (lowerText.includes("lack") && lowerText.includes("personal")) patterns.push("Lacks personal experience")
    if (lowerText.includes("structured")) patterns.push("Highly structured")
    if (lowerText.includes("consistent")) patterns.push("Consistent style")

    return patterns.length > 0 ? patterns : ["General AI patterns detected"]
  }

  private extractReasoning(text: string): string {
    // Extract reasoning from the response
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10)
    const reasoning = sentences
      .filter((s) => !s.match(/^\d+/) && s.length > 20) // Filter out scores and short sentences
      .slice(0, 3) // Take first 3 reasoning sentences
      .join(". ")

    return reasoning || "Analysis based on language model evaluation"
  }

  // Fallback methods for when API is unavailable
  private simpleCoherenceScore(text: string): number {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
    if (sentences.length < 2) return 0.5

    // Simple coherence based on sentence length consistency
    const lengths = sentences.map((s) => s.split(/\s+/).length)
    const avgLength = lengths.reduce((sum, len) => sum + len, 0) / lengths.length
    const variance = lengths.reduce((sum, len) => sum + Math.pow(len - avgLength, 2), 0) / lengths.length
    const consistency = 1 / (1 + variance / avgLength)

    return Math.min(1.0, Math.max(0.0, consistency))
  }

  private simpleTopicConsistency(text: string): number {
    const words = text.toLowerCase().split(/\s+/)
    const wordCounts = words.reduce(
      (counts, word) => {
        if (word.length > 3) {
          counts[word] = (counts[word] || 0) + 1
        }
        return counts
      },
      {} as Record<string, number>,
    )

    const repeatedWords = Object.values(wordCounts).filter((count) => count > 1).length
    const totalUniqueWords = Object.keys(wordCounts).length

    return totalUniqueWords > 0 ? repeatedWords / totalUniqueWords : 0.5
  }

  private simpleSemanticDensity(text: string): number {
    const words = text.toLowerCase().split(/\s+/)
    const contentWords = words.filter((word) => {
      return (
        word.length > 3 &&
        !["the", "and", "that", "have", "for", "not", "with", "you", "this", "but", "his", "from", "they"].includes(
          word,
        )
      )
    })

    return words.length > 0 ? contentWords.length / words.length : 0.5
  }

  private calculateAbstractionLevel(text: string): number {
    const abstractWords = [
      "concept",
      "idea",
      "theory",
      "principle",
      "notion",
      "philosophy",
      "belief",
      "understanding",
      "perspective",
      "approach",
      "methodology",
      "framework",
      "paradigm",
      "hypothesis",
    ]

    const concreteWords = [
      "table",
      "chair",
      "car",
      "house",
      "tree",
      "book",
      "computer",
      "phone",
      "door",
      "window",
      "food",
      "water",
      "person",
      "hand",
    ]

    const words = text.toLowerCase().split(/\s+/)
    const abstractCount = abstractWords.reduce((count, word) => count + words.filter((w) => w.includes(word)).length, 0)
    const concreteCount = concreteWords.reduce((count, word) => count + words.filter((w) => w.includes(word)).length, 0)

    const total = abstractCount + concreteCount
    return total > 0 ? abstractCount / total : 0.5
  }

  private calculateFormalityScore(text: string): number {
    const formalWords = [
      "therefore",
      "however",
      "furthermore",
      "consequently",
      "nevertheless",
      "moreover",
      "accordingly",
      "subsequently",
      "nonetheless",
      "henceforth",
    ]

    const informalWords = [
      "yeah",
      "okay",
      "cool",
      "awesome",
      "totally",
      "really",
      "pretty",
      "kinda",
      "sorta",
      "gonna",
      "wanna",
      "gotta",
    ]

    const words = text.toLowerCase().split(/\s+/)
    const formalCount = formalWords.reduce((count, word) => count + words.filter((w) => w === word).length, 0)
    const informalCount = informalWords.reduce((count, word) => count + words.filter((w) => w === word).length, 0)

    const total = formalCount + informalCount
    return total > 0 ? formalCount / total : 0.5
  }
}

export function createDeepInfraClient(): DeepInfraClient | null {
  const apiKey = process.env.DEEPINFRA_API_KEY
  if (!apiKey) {
    console.warn("DEEPINFRA_API_KEY not found, DeepInfra features will be disabled")
    return null
  }
  return new DeepInfraClient(apiKey)
}
