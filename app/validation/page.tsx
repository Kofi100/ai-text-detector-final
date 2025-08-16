"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Shield,
  ArrowLeft,
  BarChart3,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  RefreshCw,
} from "lucide-react"
import {
  validateModel,
  analyzeErrors,
  findWorstPerformingCategories,
  type ValidationResult,
  type ValidationMetrics,
} from "@/lib/validation"
import { getDatasetStats, LABELED_DATASET } from "@/lib/dataset"

export default function ValidationPage() {
  const [results, setResults] = useState<ValidationResult[]>([])
  const [metrics, setMetrics] = useState<ValidationMetrics | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [datasetStats, setDatasetStats] = useState(getDatasetStats())

  useEffect(() => {
    runValidation()
  }, [])

  const runValidation = async () => {
    setIsRunning(true)

    // Simulate processing time for better UX
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const validation = validateModel(LABELED_DATASET)
    setResults(validation.results)
    setMetrics(validation.metrics)
    setIsRunning(false)
  }

  const errorAnalysis = metrics ? analyzeErrors(results) : null
  const worstCategories = metrics ? findWorstPerformingCategories(metrics) : []

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.8) return "text-green-600"
    if (accuracy >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const exportResults = () => {
    const data = {
      timestamp: new Date().toISOString(),
      datasetStats,
      metrics,
      results: results.slice(0, 10), // Limit for demo
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "validation_results.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold">Model Validation</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={runValidation} disabled={isRunning}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isRunning ? "animate-spin" : ""}`} />
              {isRunning ? "Running..." : "Re-run"}
            </Button>
            <Button variant="outline" size="sm" onClick={exportResults} disabled={!metrics}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Dataset Overview */}
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{datasetStats.total}</div>
                <p className="text-xs text-gray-500">Labeled examples</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{datasetStats.balance}%</div>
                <p className="text-xs text-gray-500">
                  {datasetStats.humanCount} human, {datasetStats.aiCount} AI
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{datasetStats.categories.length}</div>
                <p className="text-xs text-gray-500">Different text types</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg Length</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{datasetStats.avgLength}</div>
                <p className="text-xs text-gray-500">Characters per sample</p>
              </CardContent>
            </Card>
          </div>

          {isRunning && (
            <Card>
              <CardContent className="py-6">
                <div className="flex items-center space-x-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <div>
                    <p className="font-medium">Running validation...</p>
                    <p className="text-sm text-gray-500">Analyzing {datasetStats.total} samples</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {metrics && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="detailed">Detailed Metrics</TabsTrigger>
                <TabsTrigger value="errors">Error Analysis</TabsTrigger>
                <TabsTrigger value="samples">Sample Results</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* Key Metrics */}
                <div className="grid md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Target className="h-5 w-5 mr-2 text-blue-600" />
                        Overall Accuracy
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className={`text-3xl font-bold ${getAccuracyColor(metrics.accuracy)}`}>
                        {(metrics.accuracy * 100).toFixed(1)}%
                      </div>
                      <Progress value={metrics.accuracy * 100} className="mt-2" />
                      <p className="text-sm text-gray-500 mt-2">
                        {results.filter((r) => r.correct).length} of {results.length} correct
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
                        F1 Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-green-600">
                        {(metrics.f1Score.overall * 100).toFixed(1)}%
                      </div>
                      <div className="mt-2 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Human:</span>
                          <span>{(metrics.f1Score.human * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>AI:</span>
                          <span>{(metrics.f1Score.ai * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2 text-purple-600" />
                        Precision/Recall
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Precision:</span>
                          <span className="font-medium">{(metrics.precision.overall * 100).toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Recall:</span>
                          <span className="font-medium">{(metrics.recall.overall * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.precision.overall * 100} className="h-2" />
                        <Progress value={metrics.recall.overall * 100} className="h-2" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Confusion Matrix */}
                <Card>
                  <CardHeader>
                    <CardTitle>Confusion Matrix</CardTitle>
                    <CardDescription>Model predictions vs actual labels</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 max-w-md">
                      <div></div>
                      <div className="text-center font-medium text-sm">Predicted Human</div>
                      <div className="text-center font-medium text-sm">Predicted AI</div>

                      <div className="font-medium text-sm">Actual Human</div>
                      <div className="bg-green-100 p-4 rounded text-center">
                        <div className="text-2xl font-bold text-green-800">{metrics.confusionMatrix.trueNegative}</div>
                        <div className="text-xs text-green-600">True Negative</div>
                      </div>
                      <div className="bg-red-100 p-4 rounded text-center">
                        <div className="text-2xl font-bold text-red-800">{metrics.confusionMatrix.falsePositive}</div>
                        <div className="text-xs text-red-600">False Positive</div>
                      </div>

                      <div className="font-medium text-sm">Actual AI</div>
                      <div className="bg-red-100 p-4 rounded text-center">
                        <div className="text-2xl font-bold text-red-800">{metrics.confusionMatrix.falseNegative}</div>
                        <div className="text-xs text-red-600">False Negative</div>
                      </div>
                      <div className="bg-green-100 p-4 rounded text-center">
                        <div className="text-2xl font-bold text-green-800">{metrics.confusionMatrix.truePositive}</div>
                        <div className="text-xs text-green-600">True Positive</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Category Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance by Category</CardTitle>
                    <CardDescription>Accuracy across different text types</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(metrics.categoryBreakdown).map(([category, stats]) => (
                        <div key={category} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{category}</Badge>
                            <span className="text-sm text-gray-500">({stats.samples} samples)</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-32">
                              <Progress value={stats.accuracy * 100} className="h-2" />
                            </div>
                            <span className={`text-sm font-medium ${getAccuracyColor(stats.accuracy)}`}>
                              {(stats.accuracy * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="detailed" className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Precision Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Human Precision</span>
                          <span className="font-medium">{(metrics.precision.human * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.precision.human * 100} />
                        <p className="text-xs text-gray-500 mt-1">
                          Of texts predicted as human, {(metrics.precision.human * 100).toFixed(1)}% were actually human
                        </p>
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>AI Precision</span>
                          <span className="font-medium">{(metrics.precision.ai * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.precision.ai * 100} />
                        <p className="text-xs text-gray-500 mt-1">
                          Of texts predicted as AI, {(metrics.precision.ai * 100).toFixed(1)}% were actually AI
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Recall Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Human Recall</span>
                          <span className="font-medium">{(metrics.recall.human * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.recall.human * 100} />
                        <p className="text-xs text-gray-500 mt-1">
                          Of all human texts, {(metrics.recall.human * 100).toFixed(1)}% were correctly identified
                        </p>
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>AI Recall</span>
                          <span className="font-medium">{(metrics.recall.ai * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.recall.ai * 100} />
                        <p className="text-xs text-gray-500 mt-1">
                          Of all AI texts, {(metrics.recall.ai * 100).toFixed(1)}% were correctly identified
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Score Distribution</CardTitle>
                    <CardDescription>Distribution of confidence scores by true label</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-2">Human Texts (should score low)</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Average Score:</span>
                            <span>
                              {(
                                metrics.scoreDistribution.human.reduce((a, b) => a + b, 0) /
                                metrics.scoreDistribution.human.length
                              ).toFixed(1)}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Min Score:</span>
                            <span>{Math.min(...metrics.scoreDistribution.human)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Max Score:</span>
                            <span>{Math.max(...metrics.scoreDistribution.human)}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">AI Texts (should score high)</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Average Score:</span>
                            <span>
                              {(
                                metrics.scoreDistribution.ai.reduce((a, b) => a + b, 0) /
                                metrics.scoreDistribution.ai.length
                              ).toFixed(1)}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Min Score:</span>
                            <span>{Math.min(...metrics.scoreDistribution.ai)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Max Score:</span>
                            <span>{Math.max(...metrics.scoreDistribution.ai)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="errors" className="space-y-6">
                {errorAnalysis && (
                  <>
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
                            False Positives
                          </CardTitle>
                          <CardDescription>Human texts incorrectly labeled as AI</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-red-600 mb-4">
                            {errorAnalysis.falsePositives.length}
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {errorAnalysis.falsePositives.slice(0, 5).map((result) => (
                              <div key={result.sampleId} className="p-2 bg-red-50 rounded text-sm">
                                <div className="flex justify-between items-center mb-1">
                                  <Badge variant="outline">{result.category}</Badge>
                                  <span className="font-medium">{result.predictedScore}%</span>
                                </div>
                                <p className="text-gray-600">{result.text}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <AlertTriangle className="h-5 w-5 mr-2 text-orange-600" />
                            False Negatives
                          </CardTitle>
                          <CardDescription>AI texts incorrectly labeled as human</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-orange-600 mb-4">
                            {errorAnalysis.falseNegatives.length}
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {errorAnalysis.falseNegatives.slice(0, 5).map((result) => (
                              <div key={result.sampleId} className="p-2 bg-orange-50 rounded text-sm">
                                <div className="flex justify-between items-center mb-1">
                                  <Badge variant="outline">{result.category}</Badge>
                                  <span className="font-medium">{result.predictedScore}%</span>
                                </div>
                                <p className="text-gray-600">{result.text}</p>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader>
                        <CardTitle>Worst Performing Categories</CardTitle>
                        <CardDescription>Categories that need improvement</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {worstCategories.slice(0, 5).map((category) => (
                            <Alert key={category.category}>
                              <Info className="h-4 w-4" />
                              <AlertDescription>
                                <div className="flex justify-between items-center">
                                  <div>
                                    <span className="font-medium">{category.category}</span> category has{" "}
                                    <span className={`font-bold ${getAccuracyColor(category.accuracy)}`}>
                                      {(category.accuracy * 100).toFixed(1)}%
                                    </span>{" "}
                                    accuracy ({category.samples} samples)
                                  </div>
                                  {category.accuracy < 0.6 && <Badge variant="destructive">Needs Attention</Badge>}
                                </div>
                              </AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>

              <TabsContent value="samples" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Sample Results</CardTitle>
                    <CardDescription>Individual predictions and their accuracy</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {results.slice(0, 20).map((result) => (
                        <div
                          key={result.sampleId}
                          className={`p-3 rounded border ${result.correct ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {result.correct ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : (
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                              )}
                              <Badge variant="outline">{result.category}</Badge>
                              <span className="text-sm text-gray-500">True: {result.trueLabel}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium">
                                Predicted: {result.predictedLabel} ({result.predictedScore}%)
                              </span>
                              <Badge
                                variant={
                                  result.confidence > 0.7
                                    ? "default"
                                    : result.confidence > 0.4
                                      ? "secondary"
                                      : "outline"
                                }
                              >
                                {(result.confidence * 100).toFixed(0)}% conf
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{result.text}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  )
}
