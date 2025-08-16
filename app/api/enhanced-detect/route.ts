import { type NextRequest, NextResponse } from "next/server"
import { enhancedMLPipeline } from "@/lib/enhanced-ml-pipeline"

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

    // Analyze with enhanced ML pipeline
    const result = await enhancedMLPipeline.analyzeText(text)

    return NextResponse.json({
      success: true,
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Enhanced detection error:", error)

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
    name: "Enhanced AI Detection API",
    version: "2.0",
    description: "Advanced AI detection using traditional ML + LLM analysis",
    features: [
      "Traditional machine learning features",
      "LLM-based perplexity analysis",
      "Semantic coherence evaluation",
      "AI pattern detection",
      "Ensemble prediction",
      "Detailed explanations",
    ],
    endpoints: {
      analyze: "POST /api/enhanced-detect",
      status: "GET /api/enhanced-detect",
    },
    requirements: {
      minTextLength: 50,
      maxTextLength: 10000,
    },
  })
}
