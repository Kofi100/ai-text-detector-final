import { type NextRequest, NextResponse } from "next/server"
import { enhancedMLPipelineWithHF } from "@/lib/enhanced-ml-pipeline-with-hf"

/**
 * 🔥 HUGGING FACE INTEGRATION API ENDPOINT
 *
 * This endpoint demonstrates how to use the Hugging Face integration
 * in your AI detection API.
 *
 * Environment Variables Required:
 * - HF_TOKEN: Your Hugging Face API token
 * - HF_ROBERTA_MODEL_ID: RoBERTa model for AI detection
 * - HF_BERT_MODEL_ID: BERT model for AI detection
 *
 * Usage:
 * POST /api/hf-detect
 * {
 *   "text": "Your text to analyze"
 * }
 */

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

    if (text.length > 10000) {
      return NextResponse.json({ error: "Text is too long. Maximum 10,000 characters allowed" }, { status: 400 })
    }

    // 🔥 MAIN INTEGRATION: Analyze with Hugging Face + other models
    const result = await enhancedMLPipelineWithHF.analyzeText(text)

    return NextResponse.json({
      success: true,
      result,
      timestamp: new Date().toISOString(),
      integration: {
        huggingFaceEnabled: result.metadata.apiUsage.huggingFaceCalls > 0,
        deepinfraEnabled: result.metadata.apiUsage.deepinfraCalls > 0,
        modelsUsed: result.metadata.modelVersions,
      },
    })
  } catch (error: any) {
    console.error("Hugging Face detection error:", error)

    return NextResponse.json(
      {
        error: "Analysis failed",
        message: error.message || "Unknown error occurred",
        timestamp: new Date().toISOString(),
        troubleshooting: {
          checkEnvironmentVariables: [
            "HF_TOKEN - Your Hugging Face API token",
            "HF_ROBERTA_MODEL_ID - RoBERTa model ID (optional)",
            "HF_BERT_MODEL_ID - BERT model ID (optional)",
          ],
          commonIssues: [
            "Invalid or expired HF_TOKEN",
            "Model not available or loading",
            "Rate limiting from Hugging Face API",
            "Network connectivity issues",
          ],
        },
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    name: "TextGenDetect with Hugging Face Integration",
    version: "3.0",
    description: "AI detection using Traditional ML + LLM + Hugging Face models",
    features: [
      "🔥 Hugging Face model integration",
      "RoBERTa-based AI detection",
      "BERT-based classification",
      "Ensemble prediction combining all models",
      "Traditional machine learning features",
      "LLM-based perplexity analysis",
      "Semantic coherence evaluation",
      "AI pattern detection",
      "Detailed explanations with model contributions",
    ],
    endpoints: {
      analyze: "POST /api/hf-detect",
      test: "GET /api/hf-detect/test",
      models: "GET /api/hf-detect/models",
      status: "GET /api/hf-detect",
    },
    requirements: {
      minTextLength: 50,
      maxTextLength: 10000,
      environmentVariables: {
        required: ["HF_TOKEN"],
        optional: ["HF_ROBERTA_MODEL_ID", "HF_BERT_MODEL_ID", "DEEPINFRA_API_KEY"],
      },
    },
    integration: {
      huggingFaceModels: {
        roberta: process.env.HF_ROBERTA_MODEL_ID || "roberta-base-openai-detector",
        bert: process.env.HF_BERT_MODEL_ID || "Hello-SimpleAI/chatgpt-detector-roberta",
      },
      ensembleWeights: {
        traditional: "40%",
        llm: "30%",
        huggingFace: "30%",
      },
    },
  })
}
