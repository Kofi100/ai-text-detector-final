import { NextResponse } from "next/server"
import { analyzeStylometry, type StylometryMetrics, type Explanation } from "@/lib/stylometry"

type ModelKey = "stylometry" | "roberta" | "bert"
type LabelKey = "human" | "ai" | "mixed"

interface ResponsePayload {
  label: LabelKey
  score: number
  model: ModelKey
  metrics: StylometryMetrics
  explanations: Explanation[]
  message?: string
}

export async function POST(req: Request) {
  try {
    const { text, model }: { text?: string; model?: ModelKey } = await req.json()
    if (!text || typeof text !== "string" || text.trim().length < 20) {
      return NextResponse.json({ error: "Please provide text with at least 20 characters." }, { status: 400 })
    }

    const chosen: ModelKey = (model as ModelKey) || "stylometry"

    if (chosen === "stylometry") {
      const res = analyzeStylometry(text)
      const payload: ResponsePayload = {
        label: res.label,
        score: res.score,
        model: "stylometry",
        metrics: res.metrics,
        explanations: res.explanations,
      }
      return NextResponse.json(payload)
    }

    // BERT/RoBERTa backends (hosted inference)
    const HF_TOKEN = process.env.HF_TOKEN
    const DEEPINFRA_API_KEY = process.env.DEEPINFRA_API_KEY

    if (!HF_TOKEN && !DEEPINFRA_API_KEY) {
      // Graceful fallback to Stylometry with a message
      const res = analyzeStylometry(text)
      const payload: ResponsePayload = {
        label: res.label,
        score: res.score,
        model: "stylometry",
        metrics: res.metrics,
        explanations: [
          {
            type: "feature",
            name: "Backend Fallback",
            value: "Stylometry",
            reason: "No provider API key configured for transformer models.",
            contribution: 0,
          },
          ...res.explanations,
        ],
        message:
          "BERT/RoBERTa not enabled. Add HF_TOKEN or DEEPINFRA_API_KEY to use hosted transformer classifiers. Returned consistent Stylometry-based result.",
      }
      return NextResponse.json(payload)
    }

    // Enhanced transformer model integration
    let label: LabelKey = "mixed"
    let score = 50
    const explanations: Explanation[] = []

    if (HF_TOKEN) {
      const modelId =
        chosen === "roberta"
          ? process.env.HF_ROBERTA_MODEL_ID || "roberta-base-openai-detector"
          : process.env.HF_BERT_MODEL_ID || "bert-base-uncased"

      try {
        const hfRes = await fetch(`https://api-inference.huggingface.co/models/${modelId}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: text.slice(0, 512), // Limit input length for transformer models
            options: { wait_for_model: true },
          }),
        })

        if (hfRes.ok) {
          const data = await hfRes.json()

          // Handle different response formats
          let aiScore = 0.5
          if (Array.isArray(data) && data.length > 0) {
            const results = Array.isArray(data[0]) ? data[0] : data
            const aiEntry = results.find(
              (x: any) =>
                String(x.label).toLowerCase().includes("ai") ||
                String(x.label).toLowerCase().includes("fake") ||
                String(x.label).toLowerCase().includes("generated"),
            )
            const humanEntry = results.find(
              (x: any) =>
                String(x.label).toLowerCase().includes("human") || String(x.label).toLowerCase().includes("real"),
            )

            if (aiEntry) {
              aiScore = aiEntry.score
            } else if (humanEntry) {
              aiScore = 1 - humanEntry.score
            }
          }

          score = Math.round(aiScore * 100)
          if (score >= 70) label = "ai"
          else if (score <= 30) label = "human"
          else label = "mixed"

          explanations.push({
            type: "feature",
            name: `${chosen.toUpperCase()} Classification`,
            value: `${(aiScore * 100).toFixed(1)}% AI confidence`,
            reason: `Transformer model prediction based on learned patterns from training data.`,
            contribution: score - 50,
          })

          // Add confidence indicator
          const confidence = Math.abs(aiScore - 0.5) * 2
          explanations.push({
            type: "feature",
            name: "Model Confidence",
            value: `${(confidence * 100).toFixed(1)}%`,
            reason:
              confidence > 0.7
                ? "High confidence prediction"
                : confidence > 0.4
                  ? "Moderate confidence"
                  : "Low confidence - borderline case",
            contribution: 0,
          })
        } else {
          throw new Error(`HF API returned ${hfRes.status}`)
        }
      } catch (error) {
        // Fallback to stylometry on API error
        const res = analyzeStylometry(text)
        return NextResponse.json({
          label: res.label,
          score: res.score,
          model: "stylometry",
          metrics: res.metrics,
          explanations: [
            {
              type: "feature",
              name: "API Fallback",
              value: "Stylometry",
              reason: `Transformer API error: ${error}. Using consistent stylometric analysis.`,
              contribution: 0,
            },
            ...res.explanations,
          ],
          message: "Transformer model unavailable; returned consistent Stylometry-based result.",
        } satisfies ResponsePayload)
      }
    }

    // Combine with stylometry for comprehensive analysis
    const sty = analyzeStylometry(text)
    const payload: ResponsePayload = {
      label,
      score,
      model: chosen,
      metrics: sty.metrics,
      explanations: [
        ...explanations,
        ...sty.explanations.slice(0, 3), // Add top stylometry insights
      ],
    }
    return NextResponse.json(payload)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 })
  }
}
