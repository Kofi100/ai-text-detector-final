"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, ArrowLeft, Download, Share, AlertTriangle, CheckCircle, Info } from "lucide-react"

interface DetectionResult {
  id: string
  filename: string
  aiProbability: number
  status: "human" | "ai" | "mixed"
  timestamp: string
  explanation: string[]
}

export default function ResultsPage({ params }: { params: { id: string } }) {
  const [result, setResult] = useState<DetectionResult | null>(null)
  const router = useRouter()

  useEffect(() => {
    const savedResults = localStorage.getItem("detectionResults")
    if (savedResults) {
      const results = JSON.parse(savedResults)
      const foundResult = results.find((r: DetectionResult) => r.id === params.id)
      if (foundResult) {
        setResult(foundResult)
      } else {
        router.push("/dashboard")
      }
    } else {
      router.push("/dashboard")
    }
  }, [params.id, router])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ai":
        return "bg-red-100 text-red-800"
      case "mixed":
        return "bg-yellow-100 text-yellow-800"
      case "human":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ai":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      case "mixed":
        return <Info className="h-5 w-5 text-yellow-600" />
      case "human":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      default:
        return <Info className="h-5 w-5 text-gray-600" />
    }
  }

  const getRecommendation = (status: string, probability: number) => {
    switch (status) {
      case "ai":
        return "This content appears to be AI-generated. Consider reviewing for authenticity."
      case "mixed":
        return "This content shows mixed signals. Some parts may be AI-generated while others appear human-written."
      case "human":
        return "This content appears to be human-written with natural language patterns."
      default:
        return "Unable to determine content origin."
    }
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading results...</p>
        </div>
      </div>
    )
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
              <span className="text-xl font-bold">TextGenDetect</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Result Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    {getStatusIcon(result.status)}
                    <span>Analysis Results</span>
                  </CardTitle>
                  <CardDescription>
                    File: {result.filename} • Analyzed on {new Date(result.timestamp).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge className={getStatusColor(result.status)}>{result.status.toUpperCase()}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">AI Probability Score</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Confidence Level</span>
                      <span className="font-medium">{result.aiProbability}%</span>
                    </div>
                    <Progress value={result.aiProbability} className="h-3" />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Human-like</span>
                      <span>AI-generated</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Recommendation</h3>
                  <p className="text-sm text-gray-600">{getRecommendation(result.status, result.aiProbability)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Analysis */}
          <Tabs defaultValue="explanation" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="explanation">Explanation</TabsTrigger>
              <TabsTrigger value="patterns">Patterns</TabsTrigger>
              <TabsTrigger value="technical">Technical Details</TabsTrigger>
            </TabsList>

            <TabsContent value="explanation">
              <Card>
                <CardHeader>
                  <CardTitle>Why This Content Was Flagged</CardTitle>
                  <CardDescription>Our AI detection model identified the following indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {result.explanation.map((explanation, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                          {index + 1}
                        </div>
                        <p className="text-sm text-gray-700">{explanation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="patterns">
              <Card>
                <CardHeader>
                  <CardTitle>Language Patterns Analysis</CardTitle>
                  <CardDescription>Statistical analysis of writing patterns and linguistic features</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Sentence Structure</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Average length</span>
                          <span>18.5 words</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Complexity score</span>
                          <span>7.2/10</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Variation</span>
                          <span>Low</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Vocabulary Analysis</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Unique words</span>
                          <span>342</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Repetition rate</span>
                          <span>High</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Formality level</span>
                          <span>Consistent</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="technical">
              <Card>
                <CardHeader>
                  <CardTitle>Technical Analysis Details</CardTitle>
                  <CardDescription>Model performance and detection methodology</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-medium mb-3">Model Information</h4>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Model Version:</span>
                          <span className="ml-2 font-medium">TextGenDetect v2.1</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Accuracy:</span>
                          <span className="ml-2 font-medium">95.3%</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Processing Time:</span>
                          <span className="ml-2 font-medium">2.3 seconds</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Content Length:</span>
                          <span className="ml-2 font-medium">1,247 words</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Detection Confidence</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Statistical Analysis</span>
                          <span className="font-medium">92%</span>
                        </div>
                        <Progress value={92} className="h-2" />
                        <div className="flex justify-between text-sm">
                          <span>Linguistic Patterns</span>
                          <span className="font-medium">87%</span>
                        </div>
                        <Progress value={87} className="h-2" />
                        <div className="flex justify-between text-sm">
                          <span>Semantic Analysis</span>
                          <span className="font-medium">89%</span>
                        </div>
                        <Progress value={89} className="h-2" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
