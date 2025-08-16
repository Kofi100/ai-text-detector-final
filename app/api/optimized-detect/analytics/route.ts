import { type NextRequest, NextResponse } from "next/server"
import { optimizedEnhancedMLPipeline } from "@/lib/optimized-enhanced-ml-pipeline"

export async function GET(request: NextRequest) {
  try {
    const analytics = optimizedEnhancedMLPipeline.getCostOptimizationStats()

    return NextResponse.json({
      success: true,
      analytics,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Analytics error:", error)

    return NextResponse.json(
      {
        error: "Failed to retrieve analytics",
        message: error.message || "Unknown error occurred",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    optimizedEnhancedMLPipeline.clearOptimizationCaches()

    return NextResponse.json({
      success: true,
      message: "All optimization caches cleared",
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error("Cache clear error:", error)

    return NextResponse.json(
      {
        error: "Failed to clear caches",
        message: error.message || "Unknown error occurred",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
