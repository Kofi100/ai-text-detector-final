"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Database, Download, Zap, BarChart3, Settings, Play, RefreshCw, CheckCircle } from "lucide-react"
import { generateLargeDataset, DATASET_TEMPLATES } from "@/lib/dataset-generator"
import { validateModel, type ValidationMetrics } from "@/lib/validation"

export default function DatasetManagerPage() {
  const [datasetSize, setDatasetSize] = useState(1000)
  const [generatedDataset, setGeneratedDataset] = useState<any[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [validationMetrics, setValidationMetrics] = useState<ValidationMetrics | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  const categories = [...new Set(DATASET_TEMPLATES.map((t) => t.category))]
  const domains = [...new Set(DATASET_TEMPLATES.map((t) => t.domain))]

  useEffect(() => {
    setSelectedCategories(categories)
  }, [])

  const generateDataset = async () => {
    setIsGenerating(true)
    setGenerationProgress(0)

    // Simulate progress for better UX
    const progressInterval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + Math.random() * 10
      })
    }, 200)

    try {
      // Generate dataset in chunks to avoid blocking UI
      const chunkSize = 100
      const chunks = Math.ceil(datasetSize / chunkSize)
      const dataset: any[] = []

      for (let i = 0; i < chunks; i++) {
        const chunkDataset = generateLargeDataset(Math.min(chunkSize, datasetSize - dataset.length))
        dataset.push(...chunkDataset)

        // Small delay to prevent UI blocking
        await new Promise((resolve) => setTimeout(resolve, 50))
      }

      setGeneratedDataset(dataset)
      setGenerationProgress(100)
    } catch (error) {
      console.error("Error generating dataset:", error)
    } finally {
      clearInterval(progressInterval)
      setIsGenerating(false)
    }
  }

  const validateGeneratedDataset = async () => {
    if (generatedDataset.length === 0) return

    setIsValidating(true)
    try {
      // Validate on a sample for performance
      const sampleSize = Math.min(200, generatedDataset.length)
      const sample = generatedDataset.slice(0, sampleSize)

      const validation = validateModel(sample)
      setValidationMetrics(validation.metrics)
    } catch (error) {
      console.error("Error validating dataset:", error)
    } finally {
      setIsValidating(false)
    }
  }

  const exportDataset = () => {
    if (generatedDataset.length === 0) return

    const exportData = {
      metadata: {
        generated_at: new Date().toISOString(),
        total_samples: generatedDataset.length,
        categories: categories,
        domains: domains,
        version: "1.0",
      },
      samples: generatedDataset,
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ai_detection_dataset_${generatedDataset.length}_samples.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getDatasetStats = () => {
    if (generatedDataset.length === 0) return null

    const humanCount = generatedDataset.filter((s) => s.label === "human").length
    const aiCount = generatedDataset.filter((s) => s.label === "ai").length
    const categoryStats: Record<string, number> = {}

    generatedDataset.forEach((sample) => {
      categoryStats[sample.category] = (categoryStats[sample.category] || 0) + 1
    })

    return {
      total: generatedDataset.length,
      human: humanCount,
      ai: aiCount,
      balance: Math.round((Math.min(humanCount, aiCount) / Math.max(humanCount, aiCount)) * 100),
      categories: categoryStats,
    }
  }

  const stats = getDatasetStats()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/validation-expanded">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Validation
              </Button>
            </Link>
            <div className="flex items-center space-x-2">
              <Database className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold">Dataset Manager</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Zap className="h-3 w-3 mr-1" />
                Large Scale
              </Badge>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={exportDataset} disabled={generatedDataset.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Export Dataset
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Generation Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Dataset Generation
              </CardTitle>
              <CardDescription>Generate large-scale datasets for training and validation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="size">Dataset Size</Label>
                  <Input
                    id="size"
                    type="number"
                    value={datasetSize}
                    onChange={(e) => setDatasetSize(Number.parseInt(e.target.value) || 1000)}
                    min="100"
                    max="10000"
                    step="100"
                  />
                  <p className="text-xs text-gray-500">Recommended: 1000-5000 samples</p>
                </div>

                <div className="space-y-2">
                  <Label>Available Templates</Label>
                  <div className="text-2xl font-bold text-blue-600">{DATASET_TEMPLATES.length}</div>
                  <p className="text-xs text-gray-500">
                    {categories.length} categories, {domains.length} domains
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Generation Status</Label>
                  <div className="flex items-center space-x-2">
                    {generatedDataset.length > 0 ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium">{generatedDataset.length} samples ready</span>
                      </>
                    ) : (
                      <>
                        <Database className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-500">No dataset generated</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Button onClick={generateDataset} disabled={isGenerating} size="lg">
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Generate Dataset
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={validateGeneratedDataset}
                  disabled={isValidating || generatedDataset.length === 0}
                >
                  {isValidating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Validating...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Validate Sample
                    </>
                  )}
                </Button>
              </div>

              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Generating samples...</span>
                    <span>{Math.round(generationProgress)}%</span>
                  </div>
                  <Progress value={generationProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Template Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Dataset Templates</CardTitle>
              <CardDescription>Available categories and domains for generation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {DATASET_TEMPLATES.map((template, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">{template.category}</Badge>
                      <span className="text-xs text-gray-500">{template.domain}</span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Human prompts:</span>
                        <span className="font-medium">{template.humanPrompts.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>AI prompts:</span>
                        <span className="font-medium">{template.aiPrompts.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sources:</span>
                        <span className="font-medium">{template.sources.length}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dataset Statistics */}
          {stats && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="distribution">Distribution</TabsTrigger>
                <TabsTrigger value="validation">Validation</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid md:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Samples</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                      <p className="text-xs text-gray-500">Generated samples</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Human Samples</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-green-600">{stats.human}</div>
                      <p className="text-xs text-gray-500">{((stats.human / stats.total) * 100).toFixed(1)}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">AI Samples</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-purple-600">{stats.ai}</div>
                      <p className="text-xs text-gray-500">{((stats.ai / stats.total) * 100).toFixed(1)}%</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stats.balance}%</div>
                      <p className="text-xs text-gray-500">Label balance</p>
                    </CardContent>
                  </Card>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Dataset Generated Successfully!</strong> You now have {stats.total} samples across{" "}
                    {Object.keys(stats.categories).length} categories. The dataset is balanced with {stats.balance}%
                    label distribution.
                  </AlertDescription>
                </Alert>
              </TabsContent>

              <TabsContent value="distribution" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Category Distribution</CardTitle>
                    <CardDescription>Sample count by category</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(stats.categories).map(([category, count]) => (
                        <div key={category} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{category}</Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-32">
                              <Progress value={(count / stats.total) * 100} className="h-2" />
                            </div>
                            <span className="text-sm font-medium w-16 text-right">
                              {count} ({((count / stats.total) * 100).toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="validation" className="space-y-6">
                {validationMetrics ? (
                  <div className="grid md:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Accuracy</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-blue-600">
                          {(validationMetrics.accuracy * 100).toFixed(1)}%
                        </div>
                        <Progress value={validationMetrics.accuracy * 100} className="mt-2" />
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Precision</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-green-600">
                          {(validationMetrics.precision.overall * 100).toFixed(1)}%
                        </div>
                        <Progress value={validationMetrics.precision.overall * 100} className="mt-2" />
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Recall</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-purple-600">
                          {(validationMetrics.recall.overall * 100).toFixed(1)}%
                        </div>
                        <Progress value={validationMetrics.recall.overall * 100} className="mt-2" />
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <Alert>
                    <BarChart3 className="h-4 w-4" />
                    <AlertDescription>
                      Click "Validate Sample" to run performance analysis on a subset of the generated dataset.
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
            </Tabs>
          )}

          {/* Sample Preview */}
          {generatedDataset.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sample Preview</CardTitle>
                <CardDescription>First 5 samples from the generated dataset</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {generatedDataset.slice(0, 5).map((sample, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Badge variant={sample.label === "human" ? "default" : "secondary"}>{sample.label}</Badge>
                          <Badge variant="outline">{sample.category}</Badge>
                          <span className="text-sm text-gray-500">{sample.metadata.domain}</span>
                        </div>
                        <span className="text-xs text-gray-400">{sample.text.length} chars</span>
                      </div>
                      <p className="text-sm text-gray-600">{sample.text.substring(0, 200)}...</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
