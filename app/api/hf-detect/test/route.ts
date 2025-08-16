import { NextResponse } from "next/server"
import { enhancedMLPipelineWithHF } from "@/lib/enhanced-ml-pipeline-with-hf"
import { createHuggingFaceClient } from "@/lib/huggingface-client"

/**
 * 🔥 HUGGING FACE INTEGRATION TEST ENDPOINT
 *
 * This endpoint tests the Hugging Face integration and provides
 * detailed diagnostics about the setup.
 */

export async function GET() {
  try {
    // Test environment variables
    const envCheck = {
      HF_TOKEN: !!process.env.HF_TOKEN,
      HF_ROBERTA_MODEL_ID: !!process.env.HF_ROBERTA_MODEL_ID,
      HF_BERT_MODEL_ID: !!process.env.HF_BERT_MODEL_ID,
      DEEPINFRA_API_KEY: !!process.env.DEEPINFRA_API_KEY,
    }

    // Test Hugging Face client creation
    const hfClient = createHuggingFaceClient()
    const hfAvailable = !!hfClient

    let connectionTest = false
    let modelStatus = {}

    if (hfClient) {
      try {
        connectionTest = await hfClient.testConnection()
        modelStatus = await hfClient.getModelStatus()
      } catch (error) {
        console.error("HF connection test failed:", error)
      }
    }

    // Test full integration
    let integrationTest = { deepinfra: false, huggingface: false, overall: false }
    try {
      integrationTest = await enhancedMLPipelineWithHF.testAllIntegrations()
    } catch (error) {
      console.error("Integration test failed:", error)
    }

    // Test with sample text
    let sampleAnalysis = null
    try {
      const sampleText =
        "This is a sample text to test the AI detection capabilities of our integrated system using multiple models including Hugging Face transformers."
      sampleAnalysis = await enhancedMLPipelineWithHF.analyzeText(sampleText)
    } catch (error) {
      console.error("Sample analysis failed:", error)
    }

    return NextResponse.json({
      status: "Test completed",
      timestamp: new Date().toISOString(),
      environment: {
        variables: envCheck,
        recommendations: [
          !envCheck.HF_TOKEN && "❌ Set HF_TOKEN environment variable",
          !envCheck.HF_ROBERTA_MODEL_ID && "⚠️ Consider setting HF_ROBERTA_MODEL_ID for custom RoBERTa model",
          !envCheck.HF_BERT_MODEL_ID && "⚠️ Consider setting HF_BERT_MODEL_ID for custom BERT model",
          !envCheck.DEEPINFRA_API_KEY && "⚠️ Set DEEPINFRA_API_KEY for enhanced LLM analysis",
        ].filter(Boolean),
      },
      huggingFace: {
        clientAvailable: hfAvailable,
        connectionWorking: connectionTest,
        modelStatus,
        defaultModels: {
          roberta: process.env.HF_ROBERTA_MODEL_ID || "roberta-base-openai-detector",
          bert: process.env.HF_BERT_MODEL_ID || "Hello-SimpleAI/chatgpt-detector-roberta",
        },
      },
      integration: {
        ...integrationTest,
        sampleAnalysisWorking: !!sampleAnalysis,
      },
      sampleAnalysis: sampleAnalysis
        ? {
            prediction: sampleAnalysis.isAI ? "AI-generated" : "Human-written",
            confidence: `${(sampleAnalysis.confidence * 100).toFixed(1)}%`,
            modelContributions: {
              traditional: `${(sampleAnalysis.traditionalML.prediction * 100).toFixed(1)}%`,
              llm: `${(sampleAnalysis.llmAnalysis.prediction * 100).toFixed(1)}%`,
              huggingFace: `${(sampleAnalysis.huggingFace.prediction * 100).toFixed(1)}%`,
            },
            processingTime: `${sampleAnalysis.metadata.processingTime}ms`,
            apiUsage: sampleAnalysis.metadata.apiUsage,
          }
        : null,
      troubleshooting: {
        commonIssues: [
          "Invalid or expired HF_TOKEN",
          "Model not available (still loading on HF)",
          "Rate limiting from Hugging Face API",
          "Network connectivity issues",
          "Model ID not found or private",
        ],
        solutions: [
          "Verify HF_TOKEN at https://huggingface.co/settings/tokens",
          "Check model availability at https://huggingface.co/models",
          "Wait for model to load (first request may be slow)",
          "Try with default models first",
          "Check Hugging Face API status",
        ],
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "Test failed",
        error: error.message,
        timestamp: new Date().toISOString(),
        troubleshooting: {
          message: "The integration test encountered an error",
          steps: [
            "Check that all environment variables are set correctly",
            "Verify network connectivity to Hugging Face API",
            "Ensure your HF_TOKEN has the correct permissions",
            "Try the individual endpoints to isolate the issue",
          ],
        },
      },
      { status: 500 },
    )
  }
}
