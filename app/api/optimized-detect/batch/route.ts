import { type NextRequest, NextResponse } from "next/server"
import { optimizedEnhancedMLPipeline } from "@/lib/optimized-enhanced-ml-pipeline"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { texts, enableCaching = true, enableBatching = true, similarityThreshold = 0.85 } = body

    if (!texts || !Array.isArray(texts)) {
      return NextResponse.json({ error: "Texts array is required" }, { status: 400 })
    }

    if (texts.length === 0) {
      return NextResponse.json({ error: "At least one text is required" }, { status: 400 })
    }

    if (texts.length > 50) {
      return NextResponse.json({ error: "Maximum 50 texts allowed per batch" }, { status: 400 })
    }

    // Validate each text
    for (let i = 0; i < texts.length; i++) {
      const text = texts[i]
      if (!text || typeof text !== "string") {
        return NextResponse.json(
          {
            error: `Text at index ${i} is invalid - must be a non-empty string`,
          },
          { status: 400 },
        )
      }

      if (text.length < 50) {
        return NextResponse.json(
          {
            error: `Text at index ${i} is too short - minimum 50 characters required`,
          },
          { status: 400 },
        )
      }

      if (text.length > 10000) {
        return NextResponse.json(
          {
            error: `Text at index ${i} is too long - maximum 10,000 characters allowed`,
          },
          { status: 400 },
        )
      }
    }

    const startTime = Date.now()

    // Analyze batch with optimized pipeline
    const results = await optimizedEnhancedMLPipeline.analyzeBatch(texts, {
      enableCaching,
      enableBatching,
      similarityThreshold,
    })

    const processingTime = Date.now() - startTime

    return NextResponse.json({
      success: true,
      results,
      batchInfo: {
        totalTexts: texts.length,
        processingTime,
        averageTimePerText: processingTime / texts.length,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Batch detection error:", error)

    return NextResponse.json(
      {
        error: "Batch analysis failed",
        message: error.message || "Unknown error occurred",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
