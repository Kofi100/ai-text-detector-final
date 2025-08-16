"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, Zap, BarChart3, Info, Clock, Target } from "lucide-react"

interface PredictionResult {
  isAI: boolean
  confidence: number
  aiProbability: number
  humanProbability: number
  explanation: {
    topFeatures: Array<{
      name: string
      value: number
      weight: number
      contribution: number
    }>
    reasoning: string
    featureCount: number
    modelType: string
  }
  features: {
    extracted: number
    names: string[]
  }
  metadata: {
    textLength: number
    wordCount: number
    sentenceCount: number
    timestamp: string
    modelVersion: string
  }
}

export default function MLInferencePage() {
  const [text, setText] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [error, setError] = useState("")
  const [analysisHistory, setAnalysisHistory] = useState<
    Array<{ text: string; result: PredictionResult; timestamp: string }>
  >([])

  const handleAnalyze = async () => {
    if (!text.trim()) return

    setIsAnalyzing(true)
    setError("")

    try {
      const response = await fetch("/api/ml-predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Analysis failed")
      }

      const predictionResult = await response.json()
      setResult(predictionResult)

      // Add to history
      setAnalysisHistory((prev) => [
        {
          text: text.slice(0, 100) + (text.length > 100 ? "..." : ""),
          result: predictionResult,
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 9),
      ]) // Keep last 10 analyses
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleClear = () => {
    setText("")
    setResult(null)
    setError("")
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600"
    if (confidence >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const formatFeatureName = (name: string) => {
    return name.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase())
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center gap-3">
        <Brain className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold">ML Inference Engine</h1>
          <p className="text-gray-600">Real-time AI detection using trained machine learning models</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Text Analysis
              </CardTitle>
              <CardDescription>Enter text to analyze with our trained ML model</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your text here for AI detection analysis..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                className="min-h-[200px]"
              />

              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  {text.length} characters, {text.split(/\s+/).filter((w) => w.length > 0).length} words
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleClear} disabled={!text && !result}>
                    Clear
                  </Button>
                  <Button onClick={handleAnalyze} disabled={!text.trim() || isAnalyzing || text.length < 50}>
                    {isAnalyzing ? "Analyzing..." : "Analyze Text"}
                  </Button>
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {text.length > 0 && text.length < 50 && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>Text must be at least 50 characters long for reliable analysis.</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {result && (
            <Tabs defaultValue="results" className="space-y-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="results">Results</TabsTrigger>
                <TabsTrigger value="explanation">Explanation</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
              </TabsList>

              <TabsContent value="results" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Prediction Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center space-y-4">
                      <div className="space-y-2">
                        <Badge variant={result.isAI ? "destructive" : "secondary"} className="text-lg px-4 py-2">
                          {result.isAI ? "AI Generated" : "Human Written"}
                        </Badge>
                        <div className={`text-2xl font-bold ${getConfidenceColor(result.confidence)}`}>
                          {(result.confidence * 100).toFixed(1)}% Confidence
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                        <div className="text-center">
                          <div className="text-lg font-semibold text-red-600">
                            {(result.aiProbability * 100).toFixed(1)}%
                          </div>
                          <div className="text-sm text-gray-600">AI Probability</div>
                          <Progress value={result.aiProbability * 100} className="mt-2" />
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-semibold text-green-600">
                            {(result.humanProbability * 100).toFixed(1)}%
                          </div>
                          <div className="text-sm text-gray-600">Human Probability</div>
                          <Progress value={result.humanProbability * 100} className="mt-2" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                      <div className="text-center">
                        <div className="text-lg font-semibold">{result.metadata.wordCount}</div>
                        <div className="text-sm text-gray-600">Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{result.metadata.sentenceCount}</div>
                        <div className="text-sm text-gray-600">Sentences</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{result.features.extracted}</div>
                        <div className="text-sm text-gray-600">Features</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{result.explanation.modelType}</div>
                        <div className="text-sm text-gray-600">Model</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="explanation" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Model Explanation</CardTitle>
                    <CardDescription>Understanding how the model made its prediction</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>{result.explanation.reasoning}</AlertDescription>
                    </Alert>

                    <div>
                      <h4 className="font-semibold mb-3">Top Contributing Features</h4>
                      <div className="space-y-3">
                        {result.explanation.topFeatures.map((feature, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                              {index + 1}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-medium">{formatFeatureName(feature.name)}</span>
                                <span className="text-sm font-mono">
                                  {feature.contribution > 0 ? "+" : ""}
                                  {feature.contribution.toFixed(3)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>Value: {feature.value.toFixed(3)}</span>
                                <span>•</span>
                                <span>Weight: {feature.weight.toFixed(3)}</span>
                              </div>
                            </div>
                            <div className="w-16">
                              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${feature.contribution > 0 ? "bg-red-500" : "bg-green-500"}`}
                                  style={{ width: `${Math.abs(feature.contribution) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Feature Analysis
                    </CardTitle>
                    <CardDescription>Detailed breakdown of extracted features</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {result.features.names.map((name, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <div className="font-medium text-sm">{formatFeatureName(name)}</div>
                          <div className="text-xs text-gray-600 mt-1">Feature {index + 1}</div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 pt-4 border-t">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="text-lg font-semibold">{result.features.extracted}</div>
                          <div className="text-sm text-gray-600">Total Features</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">{result.explanation.modelType}</div>
                          <div className="text-sm text-gray-600">Algorithm</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">v{result.metadata.modelVersion}</div>
                          <div className="text-sm text-gray-600">Model Version</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">
                            {new Date(result.metadata.timestamp).toLocaleTimeString()}
                          </div>
                          <div className="text-sm text-gray-600">Analysis Time</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Analysis History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analysisHistory.length > 0 ? (
                <div className="space-y-3">
                  {analysisHistory.map((analysis, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant={analysis.result.isAI ? "destructive" : "secondary"} className="text-xs">
                          {analysis.result.isAI ? "AI" : "Human"}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(analysis.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{analysis.text}</p>
                      <div className="text-xs text-gray-500">
                        {(analysis.result.confidence * 100).toFixed(1)}% confidence
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No analyses yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Model Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Algorithm:</span>
                <Badge variant="outline">Logistic Regression</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Features:</span>
                <Badge variant="outline">23 dimensions</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Version:</span>
                <Badge variant="outline">1.0</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Status:</span>
                <Badge variant="secondary">Production</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
