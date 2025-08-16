"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import {
  Brain,
  Zap,
  Settings,
  Play,
  Download,
  ArrowLeft,
  Clock,
  Database,
  Cpu,
  Activity,
  CheckCircle,
  Info,
} from "lucide-react"

interface TrainingConfig {
  datasetSize: number
  testSplit: number
  validationSplit: number
  featureTypes: string[]
  modelType: string
  hyperparameters: {
    learningRate: number
    iterations: number
    regularization: number
  }
  crossValidation: boolean
  crossValidationFolds: number
}

interface TrainingResult {
  modelId: string
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  trainingTime: number
  status: "training" | "completed" | "failed"
  config: TrainingConfig
}

export default function MLTrainingPage() {
  const [config, setConfig] = useState<TrainingConfig>({
    datasetSize: 1000,
    testSplit: 0.2,
    validationSplit: 0.1,
    featureTypes: ["stylometric", "linguistic", "semantic"],
    modelType: "logistic_regression",
    hyperparameters: {
      learningRate: 0.01,
      iterations: 1000,
      regularization: 0.1,
    },
    crossValidation: true,
    crossValidationFolds: 5,
  })

  const [isTraining, setIsTraining] = useState(false)
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [results, setResults] = useState<TrainingResult[]>([])
  const [currentResult, setCurrentResult] = useState<TrainingResult | null>(null)

  const handleTrain = async () => {
    setIsTraining(true)
    setTrainingProgress(0)
    setCurrentResult(null)

    const modelId = `model_${Date.now()}`

    try {
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress((prev) => {
          if (prev >= 95) {
            clearInterval(progressInterval)
            return 95
          }
          return prev + Math.random() * 10
        })
      }, 500)

      // Simulate training time
      await new Promise((resolve) => setTimeout(resolve, 5000))
      clearInterval(progressInterval)
      setTrainingProgress(100)

      // Simulate training results
      const result: TrainingResult = {
        modelId,
        accuracy: 0.85 + Math.random() * 0.1,
        precision: 0.82 + Math.random() * 0.12,
        recall: 0.88 + Math.random() * 0.08,
        f1Score: 0.84 + Math.random() * 0.1,
        trainingTime: 4500 + Math.random() * 1000,
        status: "completed",
        config: { ...config },
      }

      setCurrentResult(result)
      setResults((prev) => [result, ...prev])
    } catch (error) {
      console.error("Training failed:", error)
    } finally {
      setIsTraining(false)
    }
  }

  const updateConfig = (key: keyof TrainingConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const updateHyperparameter = (key: string, value: number) => {
    setConfig((prev) => ({
      ...prev,
      hyperparameters: { ...prev.hyperparameters, [key]: value },
    }))
  }

  const toggleFeatureType = (featureType: string) => {
    setConfig((prev) => ({
      ...prev,
      featureTypes: prev.featureTypes.includes(featureType)
        ? prev.featureTypes.filter((f) => f !== featureType)
        : [...prev.featureTypes, featureType],
    }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <Brain className="h-6 w-6 text-blue-600" />
                <div>
                  <h1 className="text-xl font-bold">ML Training Pipeline</h1>
                  <p className="text-sm text-gray-600">Train and evaluate AI detection models</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                <Database className="h-3 w-3 mr-1" />
                Enhanced Pipeline
              </Badge>
              <Link href="/enhanced-demo">
                <Button variant="outline" size="sm">
                  <Zap className="h-4 w-4 mr-2" />
                  Test Enhanced Model
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Training Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Training Configuration</span>
              </CardTitle>
              <CardDescription>Configure your ML model training parameters</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="dataset" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="dataset">Dataset</TabsTrigger>
                  <TabsTrigger value="features">Features</TabsTrigger>
                  <TabsTrigger value="model">Model</TabsTrigger>
                  <TabsTrigger value="validation">Validation</TabsTrigger>
                </TabsList>

                <TabsContent value="dataset" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="datasetSize">Dataset Size</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="datasetSize"
                            min={100}
                            max={5000}
                            step={100}
                            value={[config.datasetSize]}
                            onValueChange={(value) => updateConfig("datasetSize", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">{config.datasetSize}</span>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="testSplit">Test Split</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="testSplit"
                            min={0.1}
                            max={0.4}
                            step={0.05}
                            value={[config.testSplit]}
                            onValueChange={(value) => updateConfig("testSplit", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">{(config.testSplit * 100).toFixed(0)}%</span>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="validationSplit">Validation Split</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="validationSplit"
                            min={0.05}
                            max={0.3}
                            step={0.05}
                            value={[config.validationSplit]}
                            onValueChange={(value) => updateConfig("validationSplit", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">{(config.validationSplit * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium mb-3">Dataset Split Preview</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Training:</span>
                            <span className="font-mono">
                              {Math.floor(config.datasetSize * (1 - config.testSplit - config.validationSplit))} samples
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Validation:</span>
                            <span className="font-mono">
                              {Math.floor(config.datasetSize * config.validationSplit)} samples
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Test:</span>
                            <span className="font-mono">
                              {Math.floor(config.datasetSize * config.testSplit)} samples
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Feature Categories</h4>
                      <div className="space-y-3">
                        {[
                          { id: "stylometric", label: "Stylometric", desc: "Writing style patterns" },
                          { id: "linguistic", label: "Linguistic", desc: "Grammar and syntax" },
                          { id: "semantic", label: "Semantic", desc: "Meaning and context" },
                          { id: "perplexity", label: "Perplexity", desc: "LLM-based scoring" },
                          { id: "coherence", label: "Coherence", desc: "Text flow analysis" },
                        ].map((feature) => (
                          <div key={feature.id} className="flex items-center space-x-3">
                            <Checkbox
                              id={feature.id}
                              checked={config.featureTypes.includes(feature.id)}
                              onCheckedChange={() => toggleFeatureType(feature.id)}
                            />
                            <div>
                              <Label htmlFor={feature.id} className="font-medium">
                                {feature.label}
                              </Label>
                              <p className="text-xs text-gray-600">{feature.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <h4 className="font-medium mb-3">Selected Features Preview</h4>
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Total Features:</span>
                            <span className="ml-2">{config.featureTypes.length * 8}</span>
                          </div>
                          <div>
                            <span className="font-medium">Categories:</span>
                            <span className="ml-2">{config.featureTypes.length}</span>
                          </div>
                        </div>
                        <div className="mt-3">
                          <span className="font-medium text-sm">Active Categories:</span>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {config.featureTypes.map((type) => (
                              <Badge key={type} variant="secondary" className="text-xs">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="model" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="modelType">Model Type</Label>
                        <Select value={config.modelType} onValueChange={(value) => updateConfig("modelType", value)}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="logistic_regression">Logistic Regression</SelectItem>
                            <SelectItem value="random_forest">Random Forest</SelectItem>
                            <SelectItem value="neural_network">Neural Network</SelectItem>
                            <SelectItem value="ensemble">Ensemble Model</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="learningRate">Learning Rate</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="learningRate"
                            min={0.001}
                            max={0.1}
                            step={0.001}
                            value={[config.hyperparameters.learningRate]}
                            onValueChange={(value) => updateHyperparameter("learningRate", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">
                            {config.hyperparameters.learningRate.toFixed(3)}
                          </span>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="iterations">Iterations</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="iterations"
                            min={100}
                            max={5000}
                            step={100}
                            value={[config.hyperparameters.iterations]}
                            onValueChange={(value) => updateHyperparameter("iterations", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">{config.hyperparameters.iterations}</span>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="regularization">Regularization</Label>
                        <div className="flex items-center space-x-4 mt-2">
                          <Slider
                            id="regularization"
                            min={0.01}
                            max={1.0}
                            step={0.01}
                            value={[config.hyperparameters.regularization]}
                            onValueChange={(value) => updateHyperparameter("regularization", value[0])}
                            className="flex-1"
                          />
                          <span className="font-mono text-sm w-16">
                            {config.hyperparameters.regularization.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium mb-3">Model Configuration</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Algorithm:</span>
                            <span className="font-mono">{config.modelType.replace("_", " ")}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Learning Rate:</span>
                            <span className="font-mono">{config.hyperparameters.learningRate}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Max Iterations:</span>
                            <span className="font-mono">{config.hyperparameters.iterations}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Regularization:</span>
                            <span className="font-mono">{config.hyperparameters.regularization}</span>
                          </div>
                        </div>
                      </div>

                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          {config.modelType === "logistic_regression" &&
                            "Fast and interpretable linear model. Good for understanding feature importance."}
                          {config.modelType === "random_forest" &&
                            "Ensemble method with good performance and built-in feature importance."}
                          {config.modelType === "neural_network" &&
                            "Deep learning approach for complex pattern recognition."}
                          {config.modelType === "ensemble" && "Combines multiple models for optimal performance."}
                        </AlertDescription>
                      </Alert>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="validation" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          id="crossValidation"
                          checked={config.crossValidation}
                          onCheckedChange={(checked) => updateConfig("crossValidation", checked)}
                        />
                        <div>
                          <Label htmlFor="crossValidation" className="font-medium">
                            Cross Validation
                          </Label>
                          <p className="text-xs text-gray-600">Use k-fold cross validation for robust evaluation</p>
                        </div>
                      </div>

                      {config.crossValidation && (
                        <div>
                          <Label htmlFor="cvFolds">Cross Validation Folds</Label>
                          <div className="flex items-center space-x-4 mt-2">
                            <Slider
                              id="cvFolds"
                              min={3}
                              max={10}
                              step={1}
                              value={[config.crossValidationFolds]}
                              onValueChange={(value) => updateConfig("crossValidationFolds", value[0])}
                              className="flex-1"
                            />
                            <span className="font-mono text-sm w-16">{config.crossValidationFolds}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium mb-3">Validation Strategy</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Method:</span>
                            <span className="font-mono">
                              {config.crossValidation ? `${config.crossValidationFolds}-Fold CV` : "Hold-out"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Validation Samples:</span>
                            <span className="font-mono">
                              {config.crossValidation
                                ? Math.floor(config.datasetSize * (1 - config.testSplit))
                                : Math.floor(config.datasetSize * config.validationSplit)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Test Samples:</span>
                            <span className="font-mono">{Math.floor(config.datasetSize * config.testSplit)}</span>
                          </div>
                        </div>
                      </div>

                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          {config.crossValidation
                            ? "Cross validation provides more robust performance estimates by training and validating on multiple data splits."
                            : "Hold-out validation uses a fixed validation set. Consider cross validation for more reliable results."}
                        </AlertDescription>
                      </Alert>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end pt-6 border-t">
                <Button
                  onClick={handleTrain}
                  disabled={isTraining || config.featureTypes.length === 0}
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isTraining ? (
                    <>
                      <Cpu className="h-4 w-4 mr-2 animate-pulse" />
                      Training Model...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Training
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Training Progress */}
          {isTraining && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 animate-pulse" />
                  <span>Training in Progress</span>
                </CardTitle>
                <CardDescription>Training your AI detection model with the specified configuration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Overall Progress</span>
                    <span>{trainingProgress.toFixed(1)}%</span>
                  </div>
                  <Progress value={trainingProgress} className="h-3" />
                </div>

                <div className="grid md:grid-cols-4 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-lg font-semibold text-blue-600">{config.datasetSize}</div>
                    <div className="text-xs text-gray-600">Samples</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-lg font-semibold text-green-600">{config.featureTypes.length * 8}</div>
                    <div className="text-xs text-gray-600">Features</div>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="text-lg font-semibold text-purple-600">{config.hyperparameters.iterations}</div>
                    <div className="text-xs text-gray-600">Max Iterations</div>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="text-lg font-semibold text-orange-600">
                      {config.crossValidation ? config.crossValidationFolds : 1}
                    </div>
                    <div className="text-xs text-gray-600">CV Folds</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Results */}
          {currentResult && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span>Training Complete</span>
                  </CardTitle>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Model ID: {currentResult.modelId}
                  </Badge>
                </div>
                <CardDescription>Your model has been successfully trained and evaluated</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{(currentResult.accuracy * 100).toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                    <Progress value={currentResult.accuracy * 100} className="mt-2" />
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">
                      {(currentResult.precision * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">Precision</div>
                    <Progress value={currentResult.precision * 100} className="mt-2" />
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{(currentResult.recall * 100).toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">Recall</div>
                    <Progress value={currentResult.recall * 100} className="mt-2" />
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">
                      {(currentResult.f1Score * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">F1 Score</div>
                    <Progress value={currentResult.f1Score * 100} className="mt-2" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
                  <div>
                    <h4 className="font-semibold mb-3">Training Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Training Time:</span>
                        <span className="font-mono">{currentResult.trainingTime.toFixed(0)}ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Model Type:</span>
                        <span className="font-mono">{currentResult.config.modelType.replace("_", " ")}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Dataset Size:</span>
                        <span className="font-mono">{currentResult.config.datasetSize}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Features:</span>
                        <span className="font-mono">{currentResult.config.featureTypes.length * 8}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3">Model Performance</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Overall Score:</span>
                        <Badge
                          variant={currentResult.f1Score > 0.8 ? "secondary" : "outline"}
                          className={
                            currentResult.f1Score > 0.8
                              ? "bg-green-100 text-green-800"
                              : currentResult.f1Score > 0.7
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }
                        >
                          {currentResult.f1Score > 0.8
                            ? "Excellent"
                            : currentResult.f1Score > 0.7
                              ? "Good"
                              : "Needs Improvement"}
                        </Badge>
                      </div>
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          {currentResult.f1Score > 0.8
                            ? "Your model shows excellent performance and is ready for production use."
                            : currentResult.f1Score > 0.7
                              ? "Good performance. Consider tuning hyperparameters for better results."
                              : "Performance could be improved. Try adjusting features or model parameters."}
                        </AlertDescription>
                      </Alert>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Model
                  </Button>
                  <Link href="/enhanced-demo">
                    <Button size="sm">
                      <Zap className="h-4 w-4 mr-2" />
                      Test Model
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Training History */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Training History</span>
                </CardTitle>
                <CardDescription>Previous training runs and their performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.map((result, index) => (
                    <div key={result.modelId} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {result.modelId}
                          </Badge>
                          <Badge
                            variant={result.status === "completed" ? "secondary" : "destructive"}
                            className={
                              result.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }
                          >
                            {result.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600">
                          {result.config.modelType.replace("_", " ")} • {result.config.datasetSize} samples
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="text-lg font-semibold">{(result.accuracy * 100).toFixed(1)}%</div>
                          <div className="text-xs text-gray-600">Accuracy</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">{(result.precision * 100).toFixed(1)}%</div>
                          <div className="text-xs text-gray-600">Precision</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">{(result.recall * 100).toFixed(1)}%</div>
                          <div className="text-xs text-gray-600">Recall</div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold">{(result.f1Score * 100).toFixed(1)}%</div>
                          <div className="text-xs text-gray-600">F1 Score</div>
                        </div>
                      </div>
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
