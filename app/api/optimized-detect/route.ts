import { type NextRequest, NextResponse } from "next/server"
import { optimizedEnhancedMLPipeline } from "@/lib/optimized-enhanced-ml-pipeline"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, enableCaching = true, enableBatching = true, priority = 0, similarityThreshold = 0.85 } = body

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

    // Analyze with optimized enhanced ML pipeline
    const result = await optimizedEnhancedMLPipeline.analyzeText(text, {
      enableCaching,
      enableBatching,
      priority,
      similarityThreshold,
    })

    return NextResponse.json({
      success: true,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Optimized detection error:", error)

    return NextResponse.json(
      {
        error: "Analysis failed",
        message: error.message || "Unknown error occurred",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    name: "Optimized AI Detection API",
    version: "2.1",
    description: "Cost-optimized AI detection with caching and batching",
    features: [
      "Intelligent caching with similarity matching",
      "Batch processing for cost reduction",
      "Traditional ML + LLM ensemble",
      "Real-time cost tracking",
      "Optimization analytics",
      "Fallback mechanisms",
    ],
    endpoints: {
      analyze: "POST /api/optimized-detect",
      batch: "POST /api/optimized-detect/batch",
      analytics: "GET /api/optimized-detect/analytics",
      status: "GET /api/optimized-detect",
    },
    optimization: {
      caching: "Intelligent similarity-based caching",
      batching: "Automatic request batching",
      costReduction: "Up to 70% API cost savings",
    },
  })
}
