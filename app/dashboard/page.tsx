"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Shield, Upload, Brain, LogOut, Settings, History } from "lucide-react"

interface DetectionResult {
  id: string
  filename: string
  aiProbability: number
  status: "human" | "ai" | "mixed"
  timestamp: string
  explanation: string[]
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [textInput, setTextInput] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [results, setResults] = useState<DetectionResult[]>([])
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    // Load existing results
    const savedResults = localStorage.getItem("detectionResults")
    if (savedResults) {
      setResults(JSON.parse(savedResults))
    }
  }, [router])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const analyzeContent = async (content: string, filename: string) => {
    setIsAnalyzing(true)

    // Simulate AI analysis
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Generate mock results
    const aiProbability = Math.random() * 100
    const status: "human" | "ai" | "mixed" = aiProbability > 70 ? "ai" : aiProbability > 30 ? "mixed" : "human"

    const explanations = [
      "Repetitive sentence structures detected",
      "Unusual word frequency patterns",
      "Lack of natural language variations",
      "Consistent writing style throughout",
      "Statistical anomalies in text distribution",
    ]

    const result: DetectionResult = {
      id: Date.now().toString(),
      filename,
      aiProbability: Math.round(aiProbability),
      status,
      timestamp: new Date().toISOString(),
      explanation: explanations.slice(0, Math.floor(Math.random() * 3) + 2),
    }

    const newResults = [result, ...results]
    setResults(newResults)
    localStorage.setItem("detectionResults", JSON.stringify(newResults))

    setIsAnalyzing(false)
    setSelectedFile(null)
    setTextInput("")
  }

  const handleFileAnalysis = async () => {
    if (!selectedFile) return

    const reader = new FileReader()
    reader.onload = async (e) => {
      const content = e.target?.result as string
      await analyzeContent(content, selectedFile.name)
    }
    reader.readAsText(selectedFile)
  }

  const handleTextAnalysis = async () => {
    if (!textInput.trim()) return
    await analyzeContent(textInput, "Text Input")
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("detectionResults")
    router.push("/")
  }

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

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold">TextGenDetect</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Welcome, {user.name}</span>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  AI Text Detection
                </CardTitle>
                <CardDescription>Upload files or paste text to detect AI-generated content</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="file" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="file">File Upload</TabsTrigger>
                    <TabsTrigger value="text">Text Input</TabsTrigger>
                  </TabsList>

                  <TabsContent value="file" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="file">Upload File</Label>
                      <Input id="file" type="file" accept=".txt,.pdf,.docx" onChange={handleFileUpload} />
                      {selectedFile && <p className="text-sm text-gray-600">Selected: {selectedFile.name}</p>}
                    </div>
                    <Button onClick={handleFileAnalysis} disabled={!selectedFile || isAnalyzing} className="w-full">
                      <Upload className="h-4 w-4 mr-2" />
                      {isAnalyzing ? "Analyzing..." : "Analyze File"}
                    </Button>
                  </TabsContent>

                  <TabsContent value="text" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="text">Paste Text</Label>
                      <Textarea
                        id="text"
                        placeholder="Paste the text you want to analyze..."
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        rows={6}
                      />
                    </div>
                    <Button onClick={handleTextAnalysis} disabled={!textInput.trim() || isAnalyzing} className="w-full">
                      <Brain className="h-4 w-4 mr-2" />
                      {isAnalyzing ? "Analyzing..." : "Analyze Text"}
                    </Button>
                  </TabsContent>
                </Tabs>

                {isAnalyzing && (
                  <div className="mt-6 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Analyzing content...</span>
                      <span className="text-sm text-gray-500">This may take a moment</span>
                    </div>
                    <Progress value={33} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <History className="h-5 w-5 mr-2" />
                  Recent Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.length === 0 ? (
                  <p className="text-sm text-gray-500">No analyses yet</p>
                ) : (
                  <div className="space-y-3">
                    {results.slice(0, 5).map((result) => (
                      <div key={result.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium truncate">{result.filename}</span>
                          <Badge className={getStatusColor(result.status)}>{result.status.toUpperCase()}</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{result.aiProbability}% AI probability</span>
                          <Button variant="ghost" size="sm" asChild>
                            <a href={`/results/${result.id}`}>View</a>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Monthly Analyses</span>
                    <span>{results.length}/100</span>
                  </div>
                  <Progress value={(results.length / 100) * 100} />
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {results.filter((r) => r.status === "human").length}
                    </div>
                    <div className="text-xs text-gray-500">Human</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">
                      {results.filter((r) => r.status === "ai").length}
                    </div>
                    <div className="text-xs text-gray-500">AI Generated</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
