"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Zap, BarChart3, Clock, Target, Activity, Layers, TrendingUp } from "lucide-react"

interface EnhancedResult {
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
  features: {
    stylometric: any
    linguistic: any
    semantic: any
    perplexity: {
      score: number
      averageLogProb: number
      entropy: number
      burstiness: number
      repetitionPenalty: number
    }
    llmSemantics: {
      coherenceScore: number
      topicConsistency: number
      semanticDensity: number
      abstractionLevel: number
      formalityScore: number
    }
    aiPatterns: {
      likelihood: number
      confidence: number
      patterns: string[]
      reasoning: string
    }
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
    }
    apiUsage: {
      deepinfraTokens: number
      deepinfraCalls: number
    }
  }
}

export default function EnhancedDemo() {
  const [text, setText] = useState("")
  const [result, setResult] = useState<EnhancedResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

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
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/enhanced-detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed")
      }

      setResult(data.result)
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis")
    } finally {
      setLoading(false)
    }
  }

  const sampleTexts = [
    "The implementation of artificial intelligence in modern business processes has revolutionized operational efficiency. Organizations are increasingly leveraging machine learning algorithms to optimize their workflows and enhance decision-making capabilities. This technological advancement represents a paradigm shift in how enterprises approach data-driven solutions.",
    "I can't believe how amazing this new coffee shop is! The barista was super friendly and made the perfect latte. The atmosphere is so cozy with all these vintage decorations and soft jazz playing. I'm definitely coming back here tomorrow morning before work. My friend Sarah would absolutely love this place too.",
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <Brain className="h-8 w-8 text-purple-600" />
            Enhanced AI Detection
          </h1>
          <p className="text-lg text-gray-600">Advanced AI detection using traditional ML + LLM analysis</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Text Analysis
              </CardTitle>
              <CardDescription>Enter text to analyze with enhanced AI detection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter text to analyze (minimum 50 characters)..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[200px] resize-none"
              />

              <div className="flex flex-wrap gap-2">
                {sampleTexts.map((sample, index) => (
                  <Button key={index} variant="outline" size="sm" onClick={() => setText(sample)}>
                    Sample {index + 1}
                  </Button>
                ))}
              </div>

              <Button onClick={analyzeText} disabled={loading || !text.trim()} className="w-full">
                {loading ? (
                  <>
                    <Activity className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing with Enhanced ML...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-4 w-4" />
                    Analyze Text
                  </>
                )}
              </Button>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Analysis Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="prediction" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="prediction">Prediction</TabsTrigger>
                    <TabsTrigger value="features">Features</TabsTrigger>
                    <TabsTrigger value="explanation">Explanation</TabsTrigger>
                    <TabsTrigger value="metadata">Metadata</TabsTrigger>
                  </TabsList>

                  <TabsContent value="prediction" className="space-y-4">
                    <div className="text-center space-y-4">
                      <div className={`text-6xl font-bold ${result.isAI ? "text-red-600" : "text-green-600"}`}>
                        {(result.aiProbability * 100).toFixed(1)}%
                      </div>
                      <div className="text-xl">{result.isAI ? "AI Generated" : "Human Written"}</div>
                      <Progress value={result.confidence * 100} className="w-full max-w-md mx-auto" />
                      <div className="text-sm text-gray-600">Confidence: {(result.confidence * 100).toFixed(1)}%</div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {(result.traditionalML.prediction * 100).toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">Traditional ML</div>
                        <div className="text-xs text-gray-500">
                          Weight: {(result.traditionalML.weight * 100).toFixed(0)}%
                        </div>
                      </div>

                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">
                          {(result.llmAnalysis.prediction * 100).toFixed(1)}%
                        </div>
                        <div className="text-sm text-gray-600">LLM Analysis</div>
                        <div className="text-xs text-gray-500">
                          Weight: {(result.llmAnalysis.weight * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="features" className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold">Perplexity Analysis</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>Score: {result.features.perplexity.score.toFixed(2)}</div>
                          <div>Entropy: {result.features.perplexity.entropy.toFixed(2)}</div>
                          <div>Burstiness: {result.features.perplexity.burstiness.toFixed(2)}</div>
                          <div>Repetition: {result.features.perplexity.repetitionPenalty.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-semibold">Semantic Analysis</h4>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>Coherence: {result.features.llmSemantics.coherenceScore.toFixed(2)}</div>
                          <div>Consistency: {result.features.llmSemantics.topicConsistency.toFixed(2)}</div>
                          <div>Density: {result.features.llmSemantics.semanticDensity.toFixed(2)}</div>
                          <div>Formality: {result.features.llmSemantics.formalityScore.toFixed(2)}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-semibold">AI Patterns</h4>
                        <div className="text-sm space-y-1">
                          <div>Likelihood: {(result.features.aiPatterns.likelihood * 100).toFixed(1)}%</div>
                          <div>Patterns: {result.features.aiPatterns.patterns.join(", ")}</div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="explanation" className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Primary Indicators</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {result.explanation.primaryIndicators.map((indicator, index) => (
                          <li key={index} className="text-sm">
                            {indicator}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Supporting Evidence</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {result.explanation.supportingEvidence.map((evidence, index) => (
                          <li key={index} className="text-sm">
                            {evidence}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Reasoning</h4>
                      <p className="text-sm text-gray-700">{result.explanation.reasoning}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">Feature Importance</h4>
                      <div className="space-y-2">
                        {result.explanation.featureImportance.map((feature, index) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm">{feature.category}</span>
                            <div className="flex items-center gap-2">
                              <Progress value={feature.importance * 100} className="w-20 h-2" />
                              <span className="text-xs text-gray-500">{(feature.importance * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="metadata" className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold">Performance</h4>
                        <div className="text-sm space-y-1">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3 w-3" />
                            Processing: {result.metadata.processingTime}ms
                          </div>
                          <div>DeepInfra Calls: {result.metadata.apiUsage.deepinfraCalls}</div>
                          <div>Tokens Used: {result.metadata.apiUsage.deepinfraTokens}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-semibold">Models</h4>
                        <div className="text-sm space-y-1">
                          <div>Traditional: {result.metadata.modelVersions.traditional}</div>
                          <div>LLM: {result.metadata.modelVersions.llm}</div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Feature Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Enhanced vs Standard Detection
            </CardTitle>
            <CardDescription>Comparison of detection capabilities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-semibold text-green-600">Enhanced Detection</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-green-600" />
                    LLM-based perplexity analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-green-600" />
                    Semantic coherence evaluation
                  </li>
                  <li className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-green-600" />
                    AI pattern detection with reasoning
                  </li>
                  <li className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-green-600" />
                    Ensemble prediction with weights
                  </li>
                  <li className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-green-600" />
                    Detailed feature importance
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-600">Standard Detection</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-300 rounded" />
                    Basic stylometric features only
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-300 rounded" />
                    Simple linguistic analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-300 rounded" />
                    Rule-based pattern matching
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-300 rounded" />
                    Single model prediction
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-4 w-4 bg-gray-300 rounded" />
                    Limited explanations
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
