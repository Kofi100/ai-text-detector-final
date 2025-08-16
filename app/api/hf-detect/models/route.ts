import { NextResponse } from "next/server"
import { createHuggingFaceClient } from "@/lib/huggingface-client"

/**
 * 🔥 HUGGING FACE MODELS STATUS ENDPOINT
 *
 * This endpoint provides information about available Hugging Face models
 * and their current status.
 */

export async function GET() {
  try {
    const hfClient = createHuggingFaceClient()

    if (!hfClient) {
      return NextResponse.json(
        {
          error: "Hugging Face client not available",
          message: "HF_TOKEN environment variable not set",
          setup: {
            required: "Set HF_TOKEN environment variable",
            getToken: "https://huggingface.co/settings/tokens",
          },
        },
        { status: 503 },
      )
    }

    // Get model status
    const modelStatus = await hfClient.getModelStatus()

    // Recommended models for AI detection
    const recommendedModels = {
      aiDetection: [
        "roberta-base-openai-detector",
        "Hello-SimpleAI/chatgpt-detector-roberta",
        "openai-detector",
        "roberta-large-openai-detector",
      ],
      textClassification: [
        "cardiffnlp/twitter-roberta-base-sentiment-latest",
        "microsoft/DialoGPT-large",
        "facebook/bart-large-mnli",
      ],
      embeddings: [
        "sentence-transformers/all-MiniLM-L6-v2",
        "sentence-transformers/all-mpnet-base-v2",
        "microsoft/codebert-base",
      ],
    }

    return NextResponse.json({
      status: "Models information retrieved",
      timestamp: new Date().toISOString(),
      currentModels: {
        configured: modelStatus,
        environment: {
          roberta: process.env.HF_ROBERTA_MODEL_ID || "roberta-base-openai-detector",
          bert: process.env.HF_BERT_MODEL_ID || "Hello-SimpleAI/chatgpt-detector-roberta",
          custom: process.env.HF_CUSTOM_MODEL_ID || "not-configured",
        },
      },
      recommended: recommendedModels,
      integration: {
        howToUse: {
          step1: "Set HF_TOKEN environment variable",
          step2: "Optionally set HF_ROBERTA_MODEL_ID and HF_BERT_MODEL_ID",
          step3: "Use POST /api/hf-detect to analyze text",
          step4: "Check GET /api/hf-detect/test for diagnostics",
        },
        modelSelection: {
          forAccuracy: "Use roberta-large-openai-detector",
          forSpeed: "Use roberta-base-openai-detector",
          forCustomDomain: "Fine-tune your own model",
          forEnsemble: "Use multiple models with different strengths",
        },
      },
      documentation: {
        huggingFaceHub: "https://huggingface.co/models",
        apiDocs: "https://huggingface.co/docs/api-inference/index",
        modelCards: "Check individual model pages for usage instructions",
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        error: "Failed to retrieve model information",
        message: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
