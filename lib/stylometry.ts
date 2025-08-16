export type LabelKey = "human" | "ai" | "mixed"

export interface StylometryMetrics {
  tokens: number
  sentences: number
  typeTokenRatio: number
  avgSentenceLength: number
  sentenceLengthStd: number
  repetitionRate: number
  functionWordsRate: number
  perplexityScore: number
  burstiness: number
  readabilityScore: number
}

export interface Explanation {
  type: "feature" | "snippet"
  name?: string
  value?: number | string
  reason?: string
  contribution?: number
  text?: string
}

// Common AI-generated text patterns
const AI_PATTERNS = [
  /\b(furthermore|moreover|additionally|however|therefore|thus|consequently)\b/gi,
  /\b(it is important to note|it should be noted|it is worth mentioning)\b/gi,
  /\b(in conclusion|to summarize|in summary|overall)\b/gi,
  /\b(various|numerous|several|multiple)\b/gi,
  /\b(comprehensive|extensive|significant|substantial)\b/gi,
]

const FUNCTION_WORDS = new Set([
  "the",
  "and",
  "of",
  "to",
  "in",
  "for",
  "on",
  "with",
  "as",
  "by",
  "at",
  "from",
  "that",
  "this",
  "is",
  "are",
  "be",
  "it",
  "an",
  "or",
  "if",
  "which",
  "while",
  "however",
  "therefore",
  "moreover",
  "furthermore",
  "additionally",
  "thus",
  "consequently",
  "nevertheless",
  "nonetheless",
  "meanwhile",
  "subsequently",
])

function calculatePerplexity(tokens: string[]): number {
  if (tokens.length < 10) return 50

  const freq: Record<string, number> = {}
  for (const token of tokens) {
    freq[token] = (freq[token] || 0) + 1
  }

  let logProb = 0
  const vocabSize = Object.keys(freq).length

  for (const token of tokens) {
    const prob = freq[token] / tokens.length
    // Add smoothing to avoid log(0)
    const smoothedProb = prob + 1e-10
    logProb += Math.log2(smoothedProb)
  }

  const perplexity = Math.pow(2, -logProb / tokens.length)
  // Normalize to 0-100 scale (lower perplexity = more predictable = more AI-like)
  return Math.min(100, Math.max(0, (perplexity - 1) * 10))
}

function calculateBurstiness(sentenceLengths: number[]): number {
  if (sentenceLengths.length < 3) return 50

  const mean = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length
  const variance = sentenceLengths.reduce((acc, len) => acc + Math.pow(len - mean, 2), 0) / sentenceLengths.length
  const stdDev = Math.sqrt(variance)

  // Burstiness formula: (σ - μ) / (σ + μ)
  const burstiness = (stdDev - mean) / (stdDev + mean)

  // Convert to 0-100 scale (higher burstiness = more human-like)
  return Math.min(100, Math.max(0, (burstiness + 1) * 50))
}

function calculateReadability(text: string, avgSentenceLength: number): number {
  // Simplified Flesch Reading Ease approximation
  const syllableCount = text.toLowerCase().match(/[aeiouy]+/g)?.length || 0
  const wordCount = text.split(/\s+/).length
  const sentenceCount = text.split(/[.!?]+/).length

  if (wordCount === 0 || sentenceCount === 0) return 50

  const avgSyllablesPerWord = syllableCount / wordCount
  const fleschScore = 206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllablesPerWord

  // Convert to 0-100 scale
  return Math.min(100, Math.max(0, fleschScore))
}

export function analyzeStylometry(text: string): {
  label: LabelKey
  score: number
  metrics: StylometryMetrics
  explanations: Explanation[]
} {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length < 50) {
    return {
      label: "mixed",
      score: 50,
      metrics: {
        tokens: 0,
        sentences: 0,
        typeTokenRatio: 0,
        avgSentenceLength: 0,
        sentenceLengthStd: 0,
        repetitionRate: 0,
        functionWordsRate: 0,
        perplexityScore: 50,
        burstiness: 50,
        readabilityScore: 50,
      },
      explanations: [
        {
          type: "feature",
          name: "Text Length",
          value: "Too short",
          reason: "Need at least 50 characters for reliable analysis",
          contribution: 0,
        },
      ],
    }
  }

  const sentences = clean.split(/(?<=[.!?])\s+/g).filter((s) => s.trim().length > 0)
  const tokens = clean
    .toLowerCase()
    .replace(/[^\w\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean)

  const tokenCount = tokens.length
  const sentenceCount = sentences.length

  // Calculate metrics
  const unique = new Set(tokens)
  const typeTokenRatio = tokenCount ? unique.size / tokenCount : 0

  const sentenceLengths = sentences.map(
    (s) =>
      s
        .replace(/[^\w\s']/g, " ")
        .split(/\s+/)
        .filter(Boolean).length,
  )
  const avgSentenceLength =
    sentenceLengths.length > 0 ? sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length : 0

  const variance =
    sentenceLengths.length > 1
      ? sentenceLengths.reduce((acc, len) => acc + Math.pow(len - avgSentenceLength, 2), 0) /
        (sentenceLengths.length - 1)
      : 0
  const sentenceLengthStd = Math.sqrt(variance)

  // Word frequency analysis
  const freq: Record<string, number> = {}
  for (const token of tokens) {
    freq[token] = (freq[token] || 0) + 1
  }
  const maxFreq = Math.max(0, ...Object.values(freq))
  const repetitionRate = tokenCount ? maxFreq / tokenCount : 0

  // Function words analysis
  const functionCount = tokens.filter((t) => FUNCTION_WORDS.has(t)).length
  const functionWordsRate = tokenCount ? functionCount / tokenCount : 0

  // Advanced metrics
  const perplexityScore = calculatePerplexity(tokens)
  const burstiness = calculateBurstiness(sentenceLengths)
  const readabilityScore = calculateReadability(text, avgSentenceLength)

  // Scoring algorithm with consistent weights
  let score = 0
  const explanations: Explanation[] = []
  let totalWeight = 0

  // Feature 1: Type-Token Ratio (20% weight)
  const ttrWeight = 20
  let ttrScore = 0
  if (typeTokenRatio < 0.3) {
    ttrScore = 80 // Very AI-like
    explanations.push({
      type: "feature",
      name: "Lexical Diversity",
      value: `${(typeTokenRatio * 100).toFixed(1)}%`,
      reason: "Very low vocabulary diversity suggests repetitive, template-like generation",
      contribution: (ttrScore * ttrWeight) / 100,
    })
  } else if (typeTokenRatio < 0.4) {
    ttrScore = 60
    explanations.push({
      type: "feature",
      name: "Lexical Diversity",
      value: `${(typeTokenRatio * 100).toFixed(1)}%`,
      reason: "Below-average vocabulary diversity indicates possible AI generation",
      contribution: (ttrScore * ttrWeight) / 100,
    })
  } else if (typeTokenRatio > 0.6) {
    ttrScore = 20
    explanations.push({
      type: "feature",
      name: "Lexical Diversity",
      value: `${(typeTokenRatio * 100).toFixed(1)}%`,
      reason: "High vocabulary diversity is characteristic of human writing",
      contribution: (ttrScore * ttrWeight) / 100,
    })
  } else {
    ttrScore = 40
  }
  score += (ttrScore * ttrWeight) / 100
  totalWeight += ttrWeight

  // Feature 2: Sentence Length Consistency (15% weight)
  const slWeight = 15
  let slScore = 0
  if (sentenceLengthStd < 4 && avgSentenceLength > 8) {
    slScore = 75
    explanations.push({
      type: "feature",
      name: "Sentence Uniformity",
      value: `${sentenceLengthStd.toFixed(1)} std dev`,
      reason: "Very consistent sentence lengths suggest algorithmic generation",
      contribution: (slScore * slWeight) / 100,
    })
  } else if (sentenceLengthStd > 12) {
    slScore = 25
    explanations.push({
      type: "feature",
      name: "Sentence Variability",
      value: `${sentenceLengthStd.toFixed(1)} std dev`,
      reason: "High sentence length variation is typical of natural human writing",
      contribution: (slScore * slWeight) / 100,
    })
  } else {
    slScore = 50
  }
  score += (slScore * slWeight) / 100
  totalWeight += slWeight

  // Feature 3: Repetition Rate (15% weight)
  const repWeight = 15
  let repScore = 0
  if (repetitionRate > 0.08) {
    repScore = 70
    explanations.push({
      type: "feature",
      name: "Word Repetition",
      value: `${(repetitionRate * 100).toFixed(1)}%`,
      reason: "High repetition rate indicates limited vocabulary or template usage",
      contribution: (repScore * repWeight) / 100,
    })
  } else if (repetitionRate < 0.03) {
    repScore = 30
    explanations.push({
      type: "feature",
      name: "Word Repetition",
      value: `${(repetitionRate * 100).toFixed(1)}%`,
      reason: "Low repetition suggests natural vocabulary variation",
      contribution: (repScore * repWeight) / 100,
    })
  } else {
    repScore = 50
  }
  score += (repScore * repWeight) / 100
  totalWeight += repWeight

  // Feature 4: Function Words Rate (10% weight)
  const fwWeight = 10
  let fwScore = 0
  if (functionWordsRate > 0.4) {
    fwScore = 65
    explanations.push({
      type: "feature",
      name: "Connector Words",
      value: `${(functionWordsRate * 100).toFixed(1)}%`,
      reason: "Overuse of transition words is common in AI-generated text",
      contribution: (fwScore * fwWeight) / 100,
    })
  } else if (functionWordsRate < 0.25) {
    fwScore = 35
    explanations.push({
      type: "feature",
      name: "Connector Words",
      value: `${(functionWordsRate * 100).toFixed(1)}%`,
      reason: "Natural use of function words suggests human writing",
      contribution: (fwScore * fwWeight) / 100,
    })
  } else {
    fwScore = 50
  }
  score += (fwScore * fwWeight) / 100
  totalWeight += fwWeight

  // Feature 5: Perplexity (20% weight)
  const perpWeight = 20
  let perpScore = 0
  if (perplexityScore < 30) {
    perpScore = 75
    explanations.push({
      type: "feature",
      name: "Predictability",
      value: `${perplexityScore.toFixed(1)} perplexity`,
      reason: "Low perplexity indicates highly predictable, possibly generated text",
      contribution: (perpScore * perpWeight) / 100,
    })
  } else if (perplexityScore > 60) {
    perpScore = 25
    explanations.push({
      type: "feature",
      name: "Predictability",
      value: `${perplexityScore.toFixed(1)} perplexity`,
      reason: "High perplexity suggests unpredictable, human-like language patterns",
      contribution: (perpScore * perpWeight) / 100,
    })
  } else {
    perpScore = 50
  }
  score += (perpScore * perpWeight) / 100
  totalWeight += perpWeight

  // Feature 6: Burstiness (10% weight)
  const burstWeight = 10
  let burstScore = 0
  if (burstiness < 30) {
    burstScore = 70
    explanations.push({
      type: "feature",
      name: "Writing Rhythm",
      value: `${burstiness.toFixed(1)} burstiness`,
      reason: "Low burstiness indicates mechanical, uniform writing patterns",
      contribution: (burstScore * burstWeight) / 100,
    })
  } else if (burstiness > 70) {
    burstScore = 30
    explanations.push({
      type: "feature",
      name: "Writing Rhythm",
      value: `${burstiness.toFixed(1)} burstiness`,
      reason: "High burstiness reflects natural human writing rhythms",
      contribution: (burstScore * burstWeight) / 100,
    })
  } else {
    burstScore = 50
  }
  score += (burstScore * burstWeight) / 100
  totalWeight += burstWeight

  // Feature 7: AI Pattern Detection (10% weight)
  const patternWeight = 10
  let patternMatches = 0
  for (const pattern of AI_PATTERNS) {
    const matches = text.match(pattern)
    if (matches) {
      patternMatches += matches.length
    }
  }
  const patternDensity = tokenCount > 0 ? (patternMatches / tokenCount) * 100 : 0
  const patternScore = Math.min(80, patternDensity * 20) // Scale pattern density

  if (patternMatches > 0) {
    explanations.push({
      type: "feature",
      name: "AI Phrase Patterns",
      value: `${patternMatches} matches`,
      reason: "Contains phrases commonly used by AI text generators",
      contribution: (patternScore * patternWeight) / 100,
    })
  }
  score += (patternScore * patternWeight) / 100
  totalWeight += patternWeight

  // Normalize score
  score = totalWeight > 0 ? (score / totalWeight) * 100 : 50
  score = Math.max(0, Math.min(100, score))

  // Determine label based on score
  let label: LabelKey = "mixed"
  if (score >= 70) {
    label = "ai"
  } else if (score <= 30) {
    label = "human"
  }

  // Add summary explanation
  if (explanations.length === 0) {
    explanations.push({
      type: "feature",
      name: "Overall Assessment",
      value: "Neutral",
      reason: "Text shows balanced characteristics between human and AI writing",
      contribution: 0,
    })
  }

  return {
    label,
    score: Math.round(score),
    metrics: {
      tokens: tokenCount,
      sentences: sentenceCount,
      typeTokenRatio,
      avgSentenceLength,
      sentenceLengthStd,
      repetitionRate,
      functionWordsRate,
      perplexityScore,
      burstiness,
      readabilityScore,
    },
    explanations: explanations.slice(0, 6), // Limit to top 6 explanations
  }
}
