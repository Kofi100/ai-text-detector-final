import { type NextRequest, NextResponse } from "next/server"
import { extractStylometricFeatures, extractLinguisticFeatures, extractSemanticFeatures } from "@/lib/ml-pipeline"

// This would be loaded from your trained model in production
const MOCK_MODEL_WEIGHTS = {
  weights: [
    0.15, -0.23, 0.31, 0.08, -0.12, 0.19, 0.07, -0.25, 0.33, 0.11, -0.18, 0.22, 0.09, -0.14, 0.27, 0.05, -0.21, 0.16,
    0.13, -0.09, 0.24, 0.06, -0.17,
  ],
  bias: 0.02,
  featureNames: [
    "typeTokenRatio",
    "avgWordsPerSentence",
    "avgWordLength",
    "punctuationDensity",
    "capitalLetterRatio",
    "digitRatio",
    "whitespaceRatio",
    "sentenceVariability",
    "vocabularyRichness",
    "readabilityScore",
    "functionWordRatio",
    "modalVerbCount",
    "passiveVoiceCount",
    "complexSentenceRatio",
    "conjunctionDensity",
    "pronounDensity",
    "adverbDensity",
    "formalityScore",
    "sentimentPolarity",
    "topicCoherence",
    "abstractnessScore",
    "technicalTermDensity",
    "emotionalIntensity",
  ],
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

function extractAllFeatures(text: string): number[] {
  const stylometric = extractStylometricFeatures(text)
  const linguistic = extractLinguisticFeatures(text)
  const semantic = extractSemanticFeatures(text)

  return [...Object.values(stylometric), ...Object.values(linguistic), ...Object.values(semantic)]
}

function predictWithModel(features: number[]): { probability: number; confidence: number; explanation: any } {
  // Calculate prediction using loaded model weights
  let logit = MOCK_MODEL_WEIGHTS.bias
  for (let i = 0; i < features.length && i < MOCK_MODEL_WEIGHTS.weights.length; i++) {
    logit += MOCK_MODEL_WEIGHTS.weights[i] * features[i]
  }

  const probability = sigmoid(logit)
  const confidence = Math.abs(probability - 0.5) * 2 // Convert to 0-1 confidence scale

  // Generate feature importance explanation
  const featureImportance = features
    .map((value, index) => ({
      name: MOCK_MODEL_WEIGHTS.featureNames[index] || `feature_${index}`,
      value: value,
      weight: MOCK_MODEL_WEIGHTS.weights[index] || 0,
      contribution: (MOCK_MODEL_WEIGHTS.weights[index] || 0) * value,
    }))
    .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))

  const topFeatures = featureImportance.slice(0, 5)

  return {
    probability,
    confidence,
    explanation: {
      topFeatures,
      reasoning: generateReasoning(probability, topFeatures),
      featureCount: features.length,
      modelType: "Logistic Regression",
    },
  }
}

function generateReasoning(probability: number, topFeatures: any[]): string {
  const isAI = probability > 0.5
  const confidence = Math.abs(probability - 0.5) * 2

  let reasoning = `This text is classified as ${isAI ? "AI-generated" : "human-written"} with ${(confidence * 100).toFixed(1)}% confidence. `

  const strongestFeature = topFeatures[0]
  if (strongestFeature) {
    const impact = strongestFeature.contribution > 0 ? "increases" : "decreases"
    reasoning += `The strongest indicator is ${strongestFeature.name} (${strongestFeature.value.toFixed(3)}), which ${impact} the AI probability. `
  }

  const supportingFeatures = topFeatures
    .slice(1, 3)
    .filter((f) => f.contribution > 0 === strongestFeature.contribution > 0)

  if (supportingFeatures.length > 0) {
    reasoning += `Supporting factors include ${supportingFeatures.map((f) => f.name).join(" and ")}.`
  }

  return reasoning
}

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Text is required and must be a string" }, { status: 400 })
    }

    if (text.length < 50) {
      return NextResponse.json(
        { error: "Text must be at least 50 characters long for reliable analysis" },
        { status: 400 },
      )
    }

    // Extract features from the text
    const features = extractAllFeatures(text)

    // Make prediction using the trained model
    const prediction = predictWithModel(features)

    // Prepare response
    const response = {
      isAI: prediction.probability > 0.5,
      confidence: prediction.confidence,
      aiProbability: prediction.probability,
      humanProbability: 1 - prediction.probability,
      explanation: prediction.explanation,
      features: {
        extracted: features.length,
        names: MOCK_MODEL_WEIGHTS.featureNames,
      },
      metadata: {
        textLength: text.length,
        wordCount: text.split(/\s+/).length,
        sentenceCount: text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length,
        timestamp: new Date().toISOString(),
        modelVersion: "1.0",
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("ML prediction error:", error)
    return NextResponse.json({ error: "Failed to process prediction request" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "ML Prediction API",
    version: "1.0",
    features: MOCK_MODEL_WEIGHTS.featureNames.length,
    modelType: "Logistic Regression",
    endpoints: {
      predict: "POST /api/ml-predict",
    },
  })
}
