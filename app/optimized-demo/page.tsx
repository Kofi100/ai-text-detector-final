"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart3,
  Zap,
  Database,
  TrendingDown,
  Clock,
  DollarSign,
  RefreshCw,
  Trash2,
  Activity,
  Target,
  Layers,
} from "lucide-react"

interface OptimizedResult {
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
  features: any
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
    optimization?: {
      cachingEnabled: boolean
      batchingEnabled: boolean
      fromCache: boolean
    }
  }
}

interface Analytics {
  costTracker: {
    totalRequests: number
    totalTokens: number
    estimatedCost: number
    cacheHits: number
    cacheMisses: number
  }
  caching: {
    perplexity: {
      totalEntries: number
      totalHits: number
      hitRate: number
      totalCostSaved: number
    }
    semantics: {
      totalEntries: number
      totalHits: number
      hitRate: number
      totalCostSaved: number
    }
    patterns: {
      totalEntries: number
      totalHits: number
      hitRate: number
      totalCostSaved: number
    }
  }
  batching: {
    perplexity: {
      totalRequests: number
      totalBatches: number
      averageBatchSize: number
      efficiency: number
    }
    semantics: {
      totalRequests: number
      totalBatches: number
      averageBatchSize: number
      efficiency: number
    }
    patterns: {
      totalRequests: number
      totalBatches: number
      averageBatchSize: number
      efficiency: number
    }
  }
  optimization: {
    totalCostSaved: number
    cacheHitRate: number
    averageBatchEfficiency: number
  }
  recommendations: string[]
}

export default function OptimizedDemo() {
  const [text, setText] = useState("")
  const [result, setResult] = useState<OptimizedResult | null>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [enableCaching, setEnableCaching] = useState(true)
  const [enableBatching, setEnableBatching] = useState(true)
  const [similarityThreshold, setSimilarityThreshold] = useState(0.85)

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
      const response = await fetch("/api/optimized-detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          enableCaching,
          enableBatching,
          similarityThreshold,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Analysis failed")
      }

      setResult(data.result)

      // Fetch updated analytics
      fetchAnalytics()
    } catch (err: any) {
      setError(err.message || "An error occurred during analysis")
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/optimized-detect/analytics")
      const data = await response.json()

      if (response.ok) {
        setAnalytics(data.analytics)
      }
    } catch (err) {
      console.error("Failed to fetch analytics:", err)
    }
  }

  const clearCaches = async () => {
    try {
      const response = await fetch("/api/optimized-detect/analytics", {
        method: "DELETE",
      })

      if (response.ok) {
        fetchAnalytics()
        alert("Caches cleared successfully!")
      }
    } catch (err) {
      console.error("Failed to clear caches:", err)
    }
  }

  const sampleTexts = [
    "The implementation of artificial intelligence in modern business processes has revolutionized operational efficiency. Organizations are increasingly leveraging machine learning algorithms to optimize their workflows and enhance decision-making capabilities. This technological advancement represents a paradigm shift in how enterprises approach data-driven solutions.",
    "I can't believe how amazing this new coffee shop is! The barista was super friendly and made the perfect latte. The atmosphere is so cozy with all these vintage decorations and soft jazz playing. I'm definitely coming back here tomorrow morning before work. My friend Sarah would absolutely love this place too.",
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <Zap className="h-8 w-8 text-blue-600" />
            TextGenDetect - Optimized
          </h1>
          <p className="text-lg text-gray-600">
            Cost-optimized text generation detection with intelligent caching and batch processing
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Text Analysis
                </CardTitle>
                <CardDescription>Enter text to analyze with optimized TextGenDetect</CardDescription>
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

                {/* Optimization Settings */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="caching"
                      checked={enableCaching}
                      onChange={(e) => setEnableCaching(e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="caching" className="text-sm font-medium">
                      Enable Caching
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="batching"
                      checked={enableBatching}
                      onChange={(e) => setEnableBatching(e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="batching" className="text-sm font-medium">
                      Enable Batching
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <label htmlFor="similarity" className="text-sm font-medium">
                      Similarity: {similarityThreshold}
                    </label>
                    <input
                      type="range"
                      id="similarity"
                      min="0.5"
                      max="0.95"
                      step="0.05"
                      value={similarityThreshold}
                      onChange={(e) => setSimilarityThreshold(Number(e.target.value))}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={analyzeText} disabled={loading || !text.trim()} className="flex-1">
                    {loading ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Activity className="mr-2 h-4 w-4" />
                        Analyze Text
                      </>
                    )}
                  </Button>

                  <Button onClick={fetchAnalytics} variant="outline">
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                </div>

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
                    <Layers className="h-5 w-5" />
                    Analysis Results
                    {result.metadata.optimization?.fromCache && (
                      <Badge variant="secondary" className="ml-2">
                        <Database className="h-3 w-3 mr-1" />
                        Cached
                      </Badge>
                    )}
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
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold">Perplexity Analysis</h4>
                          <div className="text-sm space-y-1">
                            <div>Score: {result.features.perplexity.score.toFixed(2)}</div>
                            <div>Entropy: {result.features.perplexity.entropy.toFixed(2)}</div>
                            <div>Burstiness: {result.features.perplexity.burstiness.toFixed(2)}</div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-semibold">Semantic Analysis</h4>
                          <div className="text-sm space-y-1">
                            <div>Coherence: {result.features.llmSemantics.coherenceScore.toFixed(2)}</div>
                            <div>Consistency: {result.features.llmSemantics.topicConsistency.toFixed(2)}</div>
                            <div>Formality: {result.features.llmSemantics.formalityScore.toFixed(2)}</div>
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
                    </TabsContent>

                    <TabsContent value="metadata" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <h4 className="font-semibold">Performance</h4>
                          <div className="text-sm space-y-1">
                            <div>Processing Time: {result.metadata.processingTime}ms</div>
                            <div>DeepInfra Calls: {result.metadata.apiUsage.deepinfraCalls}</div>
                            <div>Tokens Used: {result.metadata.apiUsage.deepinfraTokens}</div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-semibold">Optimization</h4>
                          <div className="text-sm space-y-1">
                            <div>Caching: {result.metadata.optimization?.cachingEnabled ? "Enabled" : "Disabled"}</div>
                            <div>
                              Batching: {result.metadata.optimization?.batchingEnabled ? "Enabled" : "Disabled"}
                            </div>
                            <div>From Cache: {result.metadata.optimization?.fromCache ? "Yes" : "No"}</div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Analytics Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Cost Analytics
                </CardTitle>
                <CardDescription>Real-time optimization metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analytics ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Total Requests</span>
                        <span className="text-sm">{analytics.costTracker.totalRequests}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Cache Hit Rate</span>
                        <span className="text-sm">{(analytics.optimization.cacheHitRate * 100).toFixed(1)}%</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Batch Efficiency</span>
                        <span className="text-sm">
                          {(analytics.optimization.averageBatchEfficiency * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Cost Saved
                        </span>
                        <span className="text-sm font-bold text-green-600">
                          ${analytics.optimization.totalCostSaved.toFixed(4)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-semibold mb-2 text-sm">Cache Performance</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>Perplexity</span>
                          <span>{analytics.caching.perplexity.totalEntries} entries</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Semantics</span>
                          <span>{analytics.caching.semantics.totalEntries} entries</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Patterns</span>
                          <span>{analytics.caching.patterns.totalEntries} entries</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-semibold mb-2 text-sm">Batch Stats</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span>Avg Batch Size</span>
                          <span>{analytics.batching.perplexity.averageBatchSize.toFixed(1)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Total Batches</span>
                          <span>{analytics.batching.perplexity.totalBatches}</span>
                        </div>
                      </div>
                    </div>

                    {analytics.recommendations.length > 0 && (
                      <div className="pt-3 border-t">
                        <h4 className="font-semibold mb-2 text-sm">Recommendations</h4>
                        <ul className="space-y-1">
                          {analytics.recommendations.map((rec, index) => (
                            <li key={index} className="text-xs text-gray-600">
                              • {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Button onClick={clearCaches} variant="outline" size="sm" className="w-full bg-transparent">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear Caches
                    </Button>
                  </>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No analytics data yet</p>
                    <Button onClick={fetchAnalytics} variant="outline" size="sm" className="mt-2 bg-transparent">
                      Load Analytics
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Optimization Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Database className="h-4 w-4 text-blue-600" />
                  <span>Intelligent Caching</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Layers className="h-4 w-4 text-purple-600" />
                  <span>Batch Processing</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Target className="h-4 w-4 text-green-600" />
                  <span>Similarity Matching</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-orange-600" />
                  <span>Real-time Analytics</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-red-600" />
                  <span>Cost Tracking</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
