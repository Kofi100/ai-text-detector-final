"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, AlertCircle, Zap, Brain, Cpu, BarChart3 } from "lucide-react"

interface HFAnalysisResult {
  success: boolean
  result: {
    isAI: boolean
    confidence: number
    aiProbability: number
    traditionalML: {
      prediction: number
      confidence: number
      weight: number
    }
    llmAnalysis: {
      prediction: number
      confidence: number
      weight: number
    }
    huggingFace: {
      prediction: number
      confidence: number
      weight: number
    }
    ensemble: {
      method: string
      weights: number[]
      componentScores: number[]
    }
    explanation: {
      primaryIndicators: string[]
      supportingEvidence: string[]
      reasoning: string
      featureImportance: Array<{
        category: string
        importance: number
        contribution: number
      }>
    }
    metadata: {
      processingTime: number
      modelVersions: {
        traditional: string
        llm: string
        huggingFace: string
      }
      apiUsage: {
        deepinfraTokens: number
        deepinfraCalls: number
        huggingFaceCalls: number
      }
    }
  }
  integration: {
    huggingFaceEnabled: boolean
    deepinfraEnabled: boolean
    modelsUsed: any
  }
}

export default function HuggingFaceDemoPage() {
  const [text, setText] = useState("")
  const [result, setResult] = useState<HFAnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sampleTexts = {
    human:
      "I went to the store yesterday and bought some groceries. The weather was really nice, so I decided to walk instead of driving. On my way back, I bumped into my old friend Sarah who I hadn't seen in months. We ended up chatting for about 20 minutes about our jobs and families. It was such a pleasant surprise!",
    ai: "Artificial intelligence represents a transformative technology that has the potential to revolutionize numerous industries and aspects of human society. Through sophisticated algorithms and machine learning techniques, AI systems can process vast amounts of data, identify patterns, and make predictions with remarkable accuracy. The implementation of AI solutions continues to expand across various sectors, including healthcare, finance, transportation, and education.",
    mixed:
      "The development of renewable energy sources has become increasingly important in recent years. Solar panels and wind turbines are becoming more efficient and cost-effective. However, there are still challenges to overcome, such as energy storage and grid integration. I personally installed solar panels on my house last year, and I've been amazed by how much my electricity bill has decreased.",
  }

  const analyzeText = async () => {
    if (!text.trim()) {
      setError("Please enter some text to analyze")
      return
    }

    if (text.length < 50) {
      setError("Text must be at least 50 characters long")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("/api/hf-detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Analysis failed")
      }

      setResult(data)
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis")
    } finally {
      setLoading(false)
    }
  }

  const loadSampleText = (type: keyof typeof sampleTexts) => {
    setText(sampleTexts[type])
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">🔥 TextGenDetect with Hugging Face</h1>
          <p className="text-xl text-gray-600">
            Advanced AI Detection using Traditional ML + LLM + Hugging Face Models
          </p>
          <div className="flex justify-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Brain className="h-3 w-3" />
              Traditional ML
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              LLM Analysis
            </Badge>
            <Badge variant="default" className="flex items-center gap-1">
              <Cpu className="h-3 w-3" />
              Hugging Face
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Text Analysis
                </CardTitle>
                <CardDescription>
                  Enter text to analyze with our enhanced AI detection system including Hugging Face models
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Enter the text you want to analyze for AI generation..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="min-h-[200px] resize-none"
                />

                {/* Sample Text Buttons */}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => loadSampleText("human")}>
                    Load Human Sample
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => loadSampleText("ai")}>
                    Load AI Sample
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => loadSampleText("mixed")}>
                    Load Mixed Sample
                  </Button>
                </div>

                {/* Character Count */}
                <div className="text-sm text-gray-500">Characters: {text.length} (minimum 50 required)</div>

                {/* Analyze Button */}
                <Button onClick={analyzeText} disabled={loading || text.length < 50} className="w-full" size="lg">
                  {loading ? "Analyzing with All Models..." : "🔥 Analyze with Hugging Face + LLM + ML"}
                </Button>

                {/* Error Display */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Integration Status Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🔥 Integration Status</CardTitle>
                <CardDescription>Current status of all AI detection models</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Hugging Face</span>
                  <Badge variant={result?.integration.huggingFaceEnabled ? "default" : "secondary"}>
                    {result?.integration.huggingFaceEnabled ? "Active" : "Checking..."}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">DeepInfra LLM</span>
                  <Badge variant={result?.integration.deepinfraEnabled ? "default" : "secondary"}>
                    {result?.integration.deepinfraEnabled ? "Active" : "Checking..."}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Traditional ML</span>
                  <Badge variant="default">Always Active</Badge>
                </div>

                {result && (
                  <div className="pt-3 border-t space-y-2">
                    <div className="text-sm font-medium">Model Versions:</div>
                    <div className="text-xs space-y-1">
                      <div>Traditional: {result.result.metadata.modelVersions.traditional}</div>
                      <div>LLM: {result.result.metadata.modelVersions.llm}</div>
                      <div>HF: {result.result.metadata.modelVersions.huggingFace}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🔥 Setup Guide</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Set HF_TOKEN environment variable</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Configure model IDs (optional)</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Test integration endpoint</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Run ensemble analysis</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Results Section */}
        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {result.result.isAI ? (
                  <XCircle className="h-5 w-5 text-red-500" />
                ) : (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                )}
                Analysis Results
              </CardTitle>
              <CardDescription>Comprehensive AI detection using multiple model approaches</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="models">Models</TabsTrigger>
                  <TabsTrigger value="features">Features</TabsTrigger>
                  <TabsTrigger value="technical">Technical</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  {/* Main Result */}
                  <div className="text-center space-y-4">
                    <div className={`text-6xl font-bold ${result.result.isAI ? "text-red-500" : "text-green-500"}`}>
                      {(result.result.aiProbability * 100).toFixed(1)}%
                    </div>
                    <div className="text-xl">
                      This text appears to be{" "}
                      <span className={`font-bold ${result.result.isAI ? "text-red-600" : "text-green-600"}`}>
                        {result.result.isAI ? "AI-generated" : "human-written"}
                      </span>
                    </div>
                    <div className="text-gray-600">Confidence: {(result.result.confidence * 100).toFixed(1)}%</div>
                  </div>

                  {/* Progress Bars */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>AI Probability</span>
                        <span>{(result.result.aiProbability * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={result.result.aiProbability * 100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Confidence Level</span>
                        <span>{(result.result.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <Progress value={result.result.confidence * 100} className="h-2" />
                    </div>
                  </div>

                  {/* Primary Indicators */}
                  <div className="space-y-2">
                    <h4 className="font-semibold">Primary Indicators:</h4>
                    <ul className="space-y-1">
                      {result.result.explanation.primaryIndicators.map((indicator, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          {indicator}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Reasoning */}
                  <div className="space-y-2">
                    <h4 className="font-semibold">Analysis Reasoning:</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">{result.result.explanation.reasoning}</p>
                  </div>
                </TabsContent>

                <TabsContent value="models" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Traditional ML */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Brain className="h-4 w-4" />
                          Traditional ML
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-center">
                          {(result.result.traditionalML.prediction * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Confidence: {(result.result.traditionalML.confidence * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Weight: {(result.result.traditionalML.weight * 100).toFixed(0)}%
                        </div>
                        <Progress value={result.result.traditionalML.prediction * 100} className="h-1" />
                      </CardContent>
                    </Card>

                    {/* LLM Analysis */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          LLM Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-center">
                          {(result.result.llmAnalysis.prediction * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Confidence: {(result.result.llmAnalysis.confidence * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Weight: {(result.result.llmAnalysis.weight * 100).toFixed(0)}%
                        </div>
                        <Progress value={result.result.llmAnalysis.prediction * 100} className="h-1" />
                      </CardContent>
                    </Card>

                    {/* Hugging Face */}
                    <Card className="border-purple-200 bg-purple-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Cpu className="h-4 w-4" />🔥 Hugging Face
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="text-2xl font-bold text-center">
                          {(result.result.huggingFace.prediction * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Confidence: {(result.result.huggingFace.confidence * 100).toFixed(1)}%
                        </div>
                        <div className="text-xs text-center text-gray-600">
                          Weight: {(result.result.huggingFace.weight * 100).toFixed(0)}%
                        </div>
                        <Progress value={result.result.huggingFace.prediction * 100} className="h-1" />
                      </CardContent>
                    </Card>
                  </div>

                  {/* Ensemble Method */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Ensemble Method</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm space-y-2">
                        <div>Method: {result.result.ensemble.method.replace("_", " ").toUpperCase()}</div>
                        <div>
                          Component Scores:{" "}
                          {result.result.ensemble.componentScores.map((s) => (s * 100).toFixed(1) + "%").join(", ")}
                        </div>
                        <div>
                          Weights: {result.result.ensemble.weights.map((w) => (w * 100).toFixed(0) + "%").join(", ")}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="features" className="space-y-4">
                  {/* Feature Importance */}
                  <div className="space-y-3">
                    <h4 className="font-semibold">Feature Importance:</h4>
                    {result.result.explanation.featureImportance.map((feature, index) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>{feature.category}</span>
                          <span>{(feature.importance * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={feature.importance * 100} className="h-1" />
                      </div>
                    ))}
                  </div>

                  {/* Supporting Evidence */}
                  {result.result.explanation.supportingEvidence.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold">Supporting Evidence:</h4>
                      <ul className="space-y-1">
                        {result.result.explanation.supportingEvidence.map((evidence, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            {evidence}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="technical" className="space-y-4">
                  {/* Performance Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Performance</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Processing Time:</span>
                          <span>{result.result.metadata.processingTime}ms</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total API Calls:</span>
                          <span>
                            {result.result.metadata.apiUsage.deepinfraCalls +
                              result.result.metadata.apiUsage.huggingFaceCalls}
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">API Usage</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>DeepInfra Calls:</span>
                          <span>{result.result.metadata.apiUsage.deepinfraCalls}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>🔥 HF Calls:</span>
                          <span>{result.result.metadata.apiUsage.huggingFaceCalls}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>DeepInfra Tokens:</span>
                          <span>{result.result.metadata.apiUsage.deepinfraTokens}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Model Versions */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Model Versions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Traditional ML:</span>
                        <span>{result.result.metadata.modelVersions.traditional}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>LLM:</span>
                        <span>{result.result.metadata.modelVersions.llm}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>🔥 Hugging Face:</span>
                        <span>{result.result.metadata.modelVersions.huggingFace}</span>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}

        {/* Integration Documentation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5" />🔥 Hugging Face Integration Documentation
            </CardTitle>
            <CardDescription>How to set up and use Hugging Face models for AI detection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold">Environment Setup:</h4>
                <div className="bg-gray-100 p-3 rounded-lg text-sm font-mono">
                  <div>HF_TOKEN=your_huggingface_token</div>
                  <div>HF_ROBERTA_MODEL_ID=roberta-base-openai-detector</div>
                  <div>HF_BERT_MODEL_ID=Hello-SimpleAI/chatgpt-detector-roberta</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">API Endpoints:</h4>
                <div className="space-y-1 text-sm">
                  <div>
                    <code className="bg-gray-100 px-2 py-1 rounded">POST /api/hf-detect</code> - Analyze text
                  </div>
                  <div>
                    <code className="bg-gray-100 px-2 py-1 rounded">GET /api/hf-detect/test</code> - Test integration
                  </div>
                  <div>
                    <code className="bg-gray-100 px-2 py-1 rounded">GET /api/hf-detect/models</code> - Model status
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold">Integration Points:</h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>lib/huggingface-client.ts</strong> - Main HF client with ensemble detection
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>lib/enhanced-ml-pipeline-with-hf.ts</strong> - Integration with existing ML pipeline
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>app/api/hf-detect/</strong> - API endpoints for HF integration
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Ensemble weighting:</strong> Traditional ML (40%) + LLM (30%) + Hugging Face (30%)
                  </span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
