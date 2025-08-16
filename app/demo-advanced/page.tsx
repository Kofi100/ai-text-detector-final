"use client"

import type React from "react"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Shield,
  Upload,
  Brain,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  Info,
  Zap,
  FileText,
  Sparkles,
} from "lucide-react"

type ModelKey = "stylometry" | "roberta" | "bert"
type LabelKey = "human" | "ai" | "mixed"

interface DetectionExplanation {
  type: "feature" | "snippet"
  name?: string
  value?: number | string
  reason?: string
  contribution?: number
  text?: string
}

interface DetectionMetrics {
  tokens: number
  sentences: number
  typeTokenRatio?: number
  avgSentenceLength?: number
  sentenceLengthStd?: number
  repetitionRate?: number
  functionWordsRate?: number
}

interface DetectionResult {
  label: LabelKey
  score: number
  model: ModelKey
  metrics: DetectionMetrics
  explanations: DetectionExplanation[]
  message?: string
}

export default function AdvancedDemoPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [textInput, setTextInput] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<DetectionResult | null>(null)
  const [model, setModel] = useState<ModelKey>("stylometry")
  const [error, setError] = useState<string | null>(null)

  const disabled = useMemo(
    () => isAnalyzing || (textInput.trim().length < 50 && !selectedFile),
    [isAnalyzing, textInput, selectedFile],
  )

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setResult(null)
      setError(null)
    }
  }

  async function readFileAsText(file: File): Promise<string> {
    // For demo: handle .txt cleanly, attempt others as raw text
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ""))
      reader.onerror = (err) => reject(err)
      reader.readAsText(file)
    })
  }

  const analyze = async (content: string) => {
    setIsAnalyzing(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content, model }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || `Request failed with status ${res.status}`)
      }
      const data = (await res.json()) as DetectionResult
      setResult(data)
    } catch (e: any) {
      setError(e.message || "Failed to analyze content")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleFileAnalysis = async () => {
    if (!selectedFile) return
    try {
      const content = await readFileAsText(selectedFile)
      await analyze(content)
    } catch (e: any) {
      setError("Unable to read that file. Try a .txt file.")
    }
  }

  const handleTextAnalysis = async () => {
    if (!textInput.trim()) return
    await analyze(textInput)
  }

  const getStatusColor = (label: LabelKey) => {
    switch (label) {
      case "ai":
        return "bg-red-100 text-red-800 border-red-200"
      case "mixed":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "human":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getStatusIcon = (label: LabelKey) => {
    switch (label) {
      case "ai":
        return <AlertTriangle className="h-5 w-5 text-red-600" />
      case "mixed":
        return <Info className="h-5 w-5 text-yellow-600" />
      case "human":
        return <CheckCircle className="h-5 w-5 text-green-600" />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">TextGenDetect</span>
            <span className="text-2xl font-bold text-gray-900">TextGenDetect</span>
          </Link>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              <Sparkles className="h-3 w-3 mr-1" />
              Advanced Demo
            </Badge>
            <Link href="/signup">
              <Button>
                Get Full Access
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Detection
            <span className="text-blue-600"> with BERT/RoBERTa</span> or Stylometry
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose a model backend and analyze text for AI-likeness. This demo supports Stylometry locally and will fall
            back to Stylometry when hosted BERT/RoBERTa credentials are not configured.
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-6 w-6 mr-2 text-blue-600" />
                  AI Content Detection
                </CardTitle>
                <CardDescription>
                  Upload a file or paste text. Select your detection backend. Results include explainable indicators.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Model Select */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Detection Backend</Label>
                    <Select value={model} onValueChange={(v) => setModel(v as ModelKey)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stylometry">Stylometry (local, no API key)</SelectItem>
                        <SelectItem value="roberta">RoBERTa Classifier (requires API key)</SelectItem>
                        <SelectItem value="bert">BERT Classifier (requires API key)</SelectItem>
                      </SelectContent>
                    </Select>
                    {model !== "stylometry" && (
                      <p className="text-xs text-gray-500">
                        Tip: Configure your provider key on the server to enable {model.toUpperCase()} calls. Without a
                        key, we'll fall back to Stylometry.
                      </p>
                    )}
                  </div>
                </div>

                <Tabs defaultValue="text" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">Text Input</TabsTrigger>
                    <TabsTrigger value="file">File Upload</TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="text">Paste Text to Analyze</Label>
                      <Textarea
                        id="text"
                        placeholder="Paste the text you want to analyze for AI detection..."
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        rows={8}
                        className="resize-none"
                      />
                      <div className="text-sm text-gray-500">
                        {textInput.length} characters • Minimum 50 characters recommended
                      </div>
                    </div>

                    <Button onClick={handleTextAnalysis} disabled={disabled} className="w-full" size="lg">
                      <Zap className="h-4 w-4 mr-2" />
                      {isAnalyzing ? "Analyzing..." : "Analyze Text"}
                    </Button>
                  </TabsContent>

                  <TabsContent value="file" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="file">Upload File</Label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <Input id="file" type="file" accept=".txt" onChange={handleFileUpload} className="hidden" />
                        <Label htmlFor="file" className="cursor-pointer">
                          <div className="space-y-2">
                            <p className="text-lg font-medium">Drop files here or click to browse</p>
                            <p className="text-sm text-gray-500">For this demo, please use .txt files</p>
                          </div>
                        </Label>
                      </div>
                      {selectedFile && (
                        <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
                          <FileText className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">{selectedFile.name}</span>
                          <Badge variant="secondary">{(selectedFile.size / 1024).toFixed(1)} KB</Badge>
                        </div>
                      )}
                    </div>
                    <Button
                      onClick={handleFileAnalysis}
                      disabled={disabled || !selectedFile}
                      className="w-full"
                      size="lg"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      {isAnalyzing ? "Analyzing..." : "Analyze File"}
                    </Button>
                  </TabsContent>
                </Tabs>

                {/* Progress */}
                {isAnalyzing && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Analyzing content...</span>
                      <span className="text-sm text-gray-500">Working...</span>
                    </div>
                    <Progress value={35} className="w-full h-2" />
                  </div>
                )}

                {error && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-sm">{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Results Section */}
            {result && (
              <Card className="mt-6 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      {getStatusIcon(result.label)}
                      <span>Detection Results</span>
                    </CardTitle>
                    <Badge className={getStatusColor(result.label)}>{result.label.toUpperCase()}</Badge>
                  </div>
                  <CardDescription>
                    Model: {result.model.toUpperCase()} • Tokens: {result.metrics.tokens} • Sentences:{" "}
                    {result.metrics.sentences}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-3">AI Probability Score</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Confidence Level</span>
                          <span className="font-medium">{Math.round(result.score)}%</span>
                        </div>
                        <Progress value={result.score} className="h-3" />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Human-like</span>
                          <span>AI-generated</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-3">Key Metrics</h3>
                      <div className="space-y-2 text-sm">
                        {typeof result.metrics.typeTokenRatio === "number" && (
                          <div className="flex justify-between">
                            <span>Type-Token Ratio:</span>
                            <span className="font-medium">{(result.metrics.typeTokenRatio * 100).toFixed(1)}%</span>
                          </div>
                        )}
                        {typeof result.metrics.avgSentenceLength === "number" && (
                          <div className="flex justify-between">
                            <span>Avg Sentence Length:</span>
                            <span className="font-medium">{result.metrics.avgSentenceLength?.toFixed(1)} words</span>
                          </div>
                        )}
                        {typeof result.metrics.sentenceLengthStd === "number" && (
                          <div className="flex justify-between">
                            <span>Sentence Length Std Dev:</span>
                            <span className="font-medium">{result.metrics.sentenceLengthStd?.toFixed(1)}</span>
                          </div>
                        )}
                        {typeof result.metrics.repetitionRate === "number" && (
                          <div className="flex justify-between">
                            <span>Repetition Rate:</span>
                            <span className="font-medium">{(result.metrics.repetitionRate * 100).toFixed(1)}%</span>
                          </div>
                        )}
                        {typeof result.metrics.functionWordsRate === "number" && (
                          <div className="flex justify-between">
                            <span>Function Words Rate:</span>
                            <span className="font-medium">{(result.metrics.functionWordsRate * 100).toFixed(1)}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold">Why This Content Was Flagged</h3>
                    {result.explanations.map((ex, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                          {idx + 1}
                        </div>
                        <div className="text-sm text-gray-700">
                          {ex.type === "feature" ? (
                            <p>
                              <span className="font-medium">{ex.name}</span>:{" "}
                              {typeof ex.value === "number" ? ex.value.toString() : ex.value} — {ex.reason}{" "}
                              {typeof ex.contribution === "number" && (
                                <span className="text-gray-500">
                                  ({ex.contribution > 0 ? "+" : ""}
                                  {ex.contribution} impact)
                                </span>
                              )}
                            </p>
                          ) : (
                            <p>
                              <span className="font-medium">Snippet:</span> "{ex.text}"{" "}
                              {typeof ex.contribution === "number" && (
                                <span className="text-gray-500">
                                  ({ex.contribution > 0 ? "+" : ""}
                                  {ex.contribution} impact)
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                    {result.message ? (
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription className="text-sm">{result.message}</AlertDescription>
                      </Alert>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How It Works</CardTitle>
                <CardDescription>Model-agnostic, explainable outputs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-700">
                <p>
                  Stylometry runs locally and analyzes statistical features (type-token ratio, sentence-length variance,
                  repetition, function words). Explanations reference these features and influential snippets.
                </p>
                <p>
                  BERT/RoBERTa use hosted inference. Provide a provider API key to enable them; otherwise, we
                  transparently fall back to Stylometry and note this in the result message.
                </p>
                <p>
                  For natural-language rationales, you can optionally add an LLM explainer via the AI SDK's generateText
                  or streamText for consistent provider integration [^1][^vercel_knowledge_base].
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Demo Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    For security, this project doesn't include provider keys. Add your keys on the server to enable
                    BERT/RoBERTa. Without keys, results come from the Stylometry backend.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Next Steps</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Set provider API keys on the server</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Wire real BERT/RoBERTa inference endpoints</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>Add an LLM explainer via AI SDK for narratives</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
