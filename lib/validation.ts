import { analyzeStylometry } from "./stylometry"
import { LABELED_DATASET, type LabeledSample } from "./dataset"

export interface ValidationResult {
  sampleId: string
  text: string
  trueLabel: "human" | "ai"
  predictedLabel: "human" | "ai" | "mixed"
  predictedScore: number
  correct: boolean
  confidence: number
  category: string
  source: string
}

export interface ValidationMetrics {
  accuracy: number
  precision: {
    human: number
    ai: number
    overall: number
  }
  recall: {
    human: number
    ai: number
    overall: number
  }
  f1Score: {
    human: number
    ai: number
    overall: number
  }
  confusionMatrix: {
    truePositive: number // AI correctly identified as AI
    falsePositive: number // Human incorrectly identified as AI
    trueNegative: number // Human correctly identified as Human
    falseNegative: number // AI incorrectly identified as Human
  }
  categoryBreakdown: Record<
    string,
    {
      accuracy: number
      samples: number
    }
  >
  scoreDistribution: {
    human: number[]
    ai: number[]
  }
}

export function validateModel(samples: LabeledSample[] = LABELED_DATASET): {
  results: ValidationResult[]
  metrics: ValidationMetrics
} {
  const results: ValidationResult[] = []

  // Run predictions on all samples
  for (const sample of samples) {
    const analysis = analyzeStylometry(sample.text)

    // Convert mixed predictions to binary for validation
    let predictedBinary: "human" | "ai"
    if (analysis.label === "mixed") {
      // Use score to break ties: >50 = AI, <=50 = Human
      predictedBinary = analysis.score > 50 ? "ai" : "human"
    } else {
      predictedBinary = analysis.label
    }

    const correct = predictedBinary === sample.label
    const confidence = Math.abs(analysis.score - 50) / 50 // 0-1 scale

    results.push({
      sampleId: sample.id,
      text: sample.text.substring(0, 100) + "...",
      trueLabel: sample.label,
      predictedLabel: analysis.label,
      predictedScore: analysis.score,
      correct,
      confidence,
      category: sample.category,
      source: sample.source,
    })
  }

  // Calculate metrics
  const metrics = calculateMetrics(results)

  return { results, metrics }
}

function calculateMetrics(results: ValidationResult[]): ValidationMetrics {
  const total = results.length
  const correct = results.filter((r) => r.correct).length
  const accuracy = total > 0 ? correct / total : 0

  // Confusion matrix (treating mixed as the predicted binary label)
  let truePositive = 0 // AI correctly identified as AI
  let falsePositive = 0 // Human incorrectly identified as AI
  let trueNegative = 0 // Human correctly identified as Human
  let falseNegative = 0 // AI incorrectly identified as Human

  for (const result of results) {
    const predictedBinary =
      result.predictedLabel === "mixed" ? (result.predictedScore > 50 ? "ai" : "human") : result.predictedLabel

    if (result.trueLabel === "ai" && predictedBinary === "ai") truePositive++
    else if (result.trueLabel === "human" && predictedBinary === "ai") falsePositive++
    else if (result.trueLabel === "human" && predictedBinary === "human") trueNegative++
    else if (result.trueLabel === "ai" && predictedBinary === "human") falseNegative++
  }

  // Precision, Recall, F1
  const precisionAI = truePositive + falsePositive > 0 ? truePositive / (truePositive + falsePositive) : 0
  const recallAI = truePositive + falseNegative > 0 ? truePositive / (truePositive + falseNegative) : 0
  const f1AI = precisionAI + recallAI > 0 ? (2 * (precisionAI * recallAI)) / (precisionAI + recallAI) : 0

  const precisionHuman = trueNegative + falseNegative > 0 ? trueNegative / (trueNegative + falseNegative) : 0
  const recallHuman = trueNegative + falsePositive > 0 ? trueNegative / (trueNegative + falsePositive) : 0
  const f1Human =
    precisionHuman + recallHuman > 0 ? (2 * (precisionHuman * recallHuman)) / (precisionHuman + recallHuman) : 0

  // Category breakdown
  const categories = [...new Set(results.map((r) => r.category))]
  const categoryBreakdown: Record<string, { accuracy: number; samples: number }> = {}

  for (const category of categories) {
    const categoryResults = results.filter((r) => r.category === category)
    const categoryCorrect = categoryResults.filter((r) => r.correct).length
    categoryBreakdown[category] = {
      accuracy: categoryResults.length > 0 ? categoryCorrect / categoryResults.length : 0,
      samples: categoryResults.length,
    }
  }

  // Score distribution
  const humanScores = results.filter((r) => r.trueLabel === "human").map((r) => r.predictedScore)
  const aiScores = results.filter((r) => r.trueLabel === "ai").map((r) => r.predictedScore)

  return {
    accuracy,
    precision: {
      human: precisionHuman,
      ai: precisionAI,
      overall: (precisionHuman + precisionAI) / 2,
    },
    recall: {
      human: recallHuman,
      ai: recallAI,
      overall: (recallHuman + recallAI) / 2,
    },
    f1Score: {
      human: f1Human,
      ai: f1AI,
      overall: (f1Human + f1AI) / 2,
    },
    confusionMatrix: {
      truePositive,
      falsePositive,
      trueNegative,
      falseNegative,
    },
    categoryBreakdown,
    scoreDistribution: {
      human: humanScores,
      ai: aiScores,
    },
  }
}

export function findWorstPerformingCategories(metrics: ValidationMetrics): Array<{
  category: string
  accuracy: number
  samples: number
}> {
  return Object.entries(metrics.categoryBreakdown)
    .map(([category, stats]) => ({
      category,
      accuracy: stats.accuracy,
      samples: stats.samples,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

export function analyzeErrors(results: ValidationResult[]): {
  falsePositives: ValidationResult[] // Human labeled as AI
  falseNegatives: ValidationResult[] // AI labeled as Human
  lowConfidenceCorrect: ValidationResult[]
  highConfidenceIncorrect: ValidationResult[]
} {
  const incorrect = results.filter((r) => !r.correct)

  const falsePositives = incorrect.filter(
    (r) =>
      r.trueLabel === "human" && (r.predictedLabel === "ai" || (r.predictedLabel === "mixed" && r.predictedScore > 50)),
  )

  const falseNegatives = incorrect.filter(
    (r) =>
      r.trueLabel === "ai" &&
      (r.predictedLabel === "human" || (r.predictedLabel === "mixed" && r.predictedScore <= 50)),
  )

  const lowConfidenceCorrect = results.filter((r) => r.correct && r.confidence < 0.3)
  const highConfidenceIncorrect = results.filter((r) => !r.correct && r.confidence > 0.7)

  return {
    falsePositives,
    falseNegatives,
    lowConfidenceCorrect,
    highConfidenceIncorrect,
  }
}
