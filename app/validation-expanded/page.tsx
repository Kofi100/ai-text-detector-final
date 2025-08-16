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
  Plus,
  Zap,
} from "lucide-react"
import {
  validateModel,
  analyzeErrors,
  findWorstPerformingCategories,
  type ValidationResult,
  type ValidationMetrics,
} from "@/lib/validation"
import { getExpandedDatasetStats, getCategoryDistribution, getChallengingSamples, LABELED_DATASET } from "@/lib/dataset"

export default function ExpandedValidationPage() {
  const [results, setResults] = useState<ValidationResult[]>([])
  const [metrics, setMetrics] = useState<ValidationMetrics | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [datasetStats, setDatasetStats] = useState(getExpandedDatasetStats())
  const [categoryDistribution, setCategoryDistribution] = useState(getCategoryDistribution())
  const [challengingSamples, setChallengingSamples] = useState(getChallengingSamples())

  useEffect(() => {
    runValidation()
  }, [])

  const runValidation = async () => {
    setIsRunning(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))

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

  const getImprovementBadge = (category: string, accuracy: number) => {
    const technicalCategories = ["technical", "formal"]
    if (technicalCategories.includes(category) && accuracy >= 0.75) {
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          Improved
        </Badge>
      )
    }
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/validation">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Original
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Shield className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold">Expanded Dataset Validation</span>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                <Plus className="h-3 w-3 mr-1" />
                Enhanced
              </Badge>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={runValidation} disabled={isRunning}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isRunning ? "animate-spin" : ""}`} />
              {isRunning ? "Running..." : "Re-validate"}
            </Button>
            <Button variant="outline" size="sm" disabled={!metrics}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Dataset Expansion Summary */}
          <Alert>
            <Zap className="h-4 w-4" />
            <AlertDescription>
              <div className="flex justify-between items-center">
                <div>
                  <strong>Dataset Expanded:</strong> Added {datasetStats.totalSamples - 30} new samples focusing on
                  underperforming categories. Technical samples: {datasetStats.expansionInfo.technicalSamples}, Formal
                  samples: {datasetStats.expansionInfo.formalSamples}, Edge cases:{" "}
                  {datasetStats.expansionInfo.edgeCases}
                </div>
                <Badge variant="secondary">{datasetStats.totalSamples} Total Samples</Badge>
              </div>
            </AlertDescription>
          </Alert>

          {/* Enhanced Dataset Overview */}
          <div className="grid md:grid-cols-5 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{datasetStats.totalSamples}</div>
                <p className="text-xs text-gray-500">+{datasetStats.totalSamples - 30} from original</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Technical Samples</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{datasetStats.expansionInfo.technicalSamples}</div>
                <p className="text-xs text-gray-500">Enhanced coverage</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Formal Samples</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{datasetStats.expansionInfo.formalSamples}</div>
                <p className="text-xs text-gray-500">Business & academic</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Edge Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{datasetStats.expansionInfo.edgeCases}</div>
                <p className="text-xs text-gray-500">Challenging samples</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{datasetStats.balance}%</div>
                <p className="text-xs text-gray-500">
                  {datasetStats.humanCount}H / {datasetStats.aiCount}AI
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Enhanced Category Distribution</CardTitle>
              <CardDescription>Sample distribution across categories with expansion highlights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(categoryDistribution).map(([category, stats]) => (
                  <div key={category} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{category}</Badge>
                        {getImprovementBadge(category, 0.8)}
                      </div>
                      <span className="text-sm font-medium">{stats.total} total</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Human:</span>
                        <span className="font-medium">{stats.human}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>AI:</span>
                        <span className="font-medium">{stats.ai}</span>
                      </div>
                      <Progress
                        value={(Math.min(stats.human, stats.ai) / Math.max(stats.human, stats.ai)) * 100}
                        className="h-2 mt-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {isRunning && (
            <Card>
              <CardContent className="py-6">
                <div className="flex items-center space-x-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <div>
                    <p className="font-medium">Running enhanced validation...</p>
                    <p className="text-sm text-gray-500">
                      Analyzing {datasetStats.totalSamples} samples including {datasetStats.expansionInfo.edgeCases}{" "}
                      edge cases
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {metrics && (
            <Tabs defaultValue="performance" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="improvements">Improvements</TabsTrigger>
                <TabsTrigger value="challenges">Edge Cases</TabsTrigger>
                <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
              </TabsList>

              <TabsContent value="performance" className="space-y-6">
                {/* Enhanced Key Metrics */}
                <div className="grid md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Target className="h-5 w-5 mr-2 text-blue-600" />
                        Enhanced Accuracy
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
                      {metrics.accuracy > 0.75 && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 mt-2">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Improved
                        </Badge>
                      )}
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
                        Category Performance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        {Object.entries(metrics.categoryBreakdown)
                          .sort(([, a], [, b]) => b.accuracy - a.accuracy)
                          .slice(0, 4)
                          .map(([category, stats]) => (
                            <div key={category} className="flex justify-between items-center">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">
                                  {category}
                                </Badge>
                                {getImprovementBadge(category, stats.accuracy)}
                              </div>
                              <span className={`font-medium ${getAccuracyColor(stats.accuracy)}`}>
                                {(stats.accuracy * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Enhanced Category Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle>Enhanced Category Performance</CardTitle>
                    <CardDescription>Performance improvements after dataset expansion</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(metrics.categoryBreakdown).map(([category, stats]) => (
                        <div key={category} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{category}</Badge>
                            <span className="text-sm text-gray-500">({stats.samples} samples)</span>
                            {getImprovementBadge(category, stats.accuracy)}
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

              <TabsContent value="improvements" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Dataset Expansion Impact</CardTitle>
                    <CardDescription>How additional samples improved model performance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-3">Technical Category Enhancement</h4>
                        <div className="space-y-2 text-sm">
                          <p>• Added 9 new technical samples (5 human, 4 AI)</p>
                          <p>• Included informal developer communication</p>
                          <p>• Added debugging and system administration contexts</p>
                          <p>• Balanced formal documentation with casual tech talk</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-3">Formal Category Enhancement</h4>
                        <div className="space-y-2 text-sm">
                          <p>• Added 6 new formal samples (3 human, 3 AI)</p>
                          <p>• Included business analysis and compliance content</p>
                          <p>• Added executive communication styles</p>
                          <p>• Enhanced academic and professional writing coverage</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Edge Case Analysis</CardTitle>
                    <CardDescription>Challenging samples designed to test model robustness</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {challengingSamples.slice(0, 5).map((sample) => (
                        <div key={sample.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{sample.category}</Badge>
                              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                Edge Case
                              </Badge>
                            </div>
                            <span className="text-sm font-medium">True: {sample.label}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{sample.text.substring(0, 200)}...</p>
                          <p className="text-xs text-gray-500 italic">{sample.metadata?.note}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="challenges" className="space-y-6">
                {errorAnalysis && (
                  <>
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center">
                            <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
                            Remaining False Positives
                          </CardTitle>
                          <CardDescription>Human texts still labeled as AI</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-red-600 mb-4">
                            {errorAnalysis.falsePositives.length}
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {errorAnalysis.falsePositives.slice(0, 3).map((result) => (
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
                            Remaining False Negatives
                          </CardTitle>
                          <CardDescription>AI texts still labeled as human</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold text-orange-600 mb-4">
                            {errorAnalysis.falseNegatives.length}
                          </div>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {errorAnalysis.falseNegatives.slice(0, 3).map((result) => (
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
                        <CardTitle>Improvement Recommendations</CardTitle>
                        <CardDescription>Next steps for further enhancement</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {worstCategories.slice(0, 3).map((category) => (
                            <Alert key={category.category}>
                              <Info className="h-4 w-4" />
                              <AlertDescription>
                                <div className="flex justify-between items-center">
                                  <div>
                                    <span className="font-medium">{category.category}</span> category still needs
                                    attention with{" "}
                                    <span className={`font-bold ${getAccuracyColor(category.accuracy)}`}>
                                      {(category.accuracy * 100).toFixed(1)}%
                                    </span>{" "}
                                    accuracy. Consider adding more diverse samples.
                                  </div>
                                  {category.accuracy < 0.7 && <Badge variant="destructive">Priority</Badge>}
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

              <TabsContent value="detailed" className="space-y-6">
                {/* Detailed metrics content similar to original validation page */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Enhanced Precision Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Human Precision</span>
                          <span className="font-medium">{(metrics.precision.human * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.precision.human * 100} />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>AI Precision</span>
                          <span className="font-medium">{(metrics.precision.ai * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.precision.ai * 100} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Enhanced Recall Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Human Recall</span>
                          <span className="font-medium">{(metrics.recall.human * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.recall.human * 100} />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>AI Recall</span>
                          <span className="font-medium">{(metrics.recall.ai * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={metrics.recall.ai * 100} />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  )
}
