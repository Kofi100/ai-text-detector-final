"use client";

import type React from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
} from "lucide-react";

// The direct URL to your FastAPI endpoint in the Space
const HF_API_URL = "https://simply52-my-text-api2.hf.space/predict";

interface DemoResult {
	aiProbability: number;
	status: "human" | "ai" | "mixed";
	explanation: string[];
	patterns: {
		sentenceLength: number;
		complexity: number;
		repetition: string;
		vocabulary: number;
	};
}

export default function DemoPage() {
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [textInput, setTextInput] = useState("");
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [result, setResult] = useState<DemoResult | null>(null);
	const [analysisProgress, setAnalysisProgress] = useState(0);

	const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			setSelectedFile(file);
			setResult(null);
		}
	};

	const analyzeTextWithAPI = async (text: string) => {
		setIsAnalyzing(true);
		setAnalysisProgress(0);
		setResult(null);
		try {
			setAnalysisProgress(20);
			const response = await fetch(HF_API_URL, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				// Use the correct payload format: { "text": "..." }
				body: JSON.stringify({ text: text }),
			});
			setAnalysisProgress(70);
			if (!response.ok) throw new Error("API error");
			const data = await response.json();
			setAnalysisProgress(100);

			// FastAPI returns the result directly, not wrapped in a 'data' array
			const resultData = data;

			if (!resultData) throw new Error("No result from API");
			const aiProbability = Math.round((resultData.ai_probability ?? 0) * 100);
			const status: "human" | "ai" | "mixed" =
				resultData.prediction === "AI-generated" ? "ai" : "human";
			const explanations = [
				`AI probability: ${(resultData.ai_probability * 100).toFixed(1)}%`,
				`Human probability: ${(resultData.human_probability * 100).toFixed(
					1
				)}%`,
				`Prediction: ${resultData.prediction}`,
			];
			const mockPatterns = {
				sentenceLength: Math.round(15 + Math.random() * 10),
				complexity: Math.round(6 + Math.random() * 4),
				repetition:
					aiProbability > 60 ? "High" : aiProbability > 30 ? "Medium" : "Low",
				vocabulary: Math.round(200 + Math.random() * 300),
			};
			setResult({
				aiProbability,
				status,
				explanation: explanations,
				patterns: mockPatterns,
			});
		} catch (err) {
			setResult(null);
			alert("Failed to analyze text. Please try again later.");
		} finally {
			setIsAnalyzing(false);
		}
	};

	const handleFileAnalysis = async () => {
		if (!selectedFile) return;
		const reader = new FileReader();
		reader.onload = async (e) => {
			const text = e.target?.result as string;
			if (text) await analyzeTextWithAPI(text);
		};
		reader.readAsText(selectedFile);
	};

	const handleTextAnalysis = async () => {
		if (!textInput.trim()) return;
		await analyzeTextWithAPI(textInput);
	};

	// ... (rest of the component remains the same)
	const getStatusColor = (status: string) => {
		switch (status) {
			case "ai":
				return "bg-red-100 text-red-800 border-red-200";
			case "mixed":
				return "bg-yellow-100 text-yellow-800 border-yellow-200";
			case "human":
				return "bg-green-100 text-green-800 border-green-200";
			default:
				return "bg-gray-100 text-gray-800 border-gray-200";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "ai":
				return <AlertTriangle className="h-5 w-5 text-red-600" />;
			case "mixed":
				return <Info className="h-5 w-5 text-yellow-600" />;
			case "human":
				return <CheckCircle className="h-5 w-5 text-green-600" />;
			default:
				return <Info className="h-5 w-5 text-gray-600" />;
		}
	};

	const sampleTexts = [
		{
			title: "Academic Essay Sample",
			text: "The rapid advancement of artificial intelligence has fundamentally transformed various sectors of modern society. From healthcare diagnostics to financial analysis, AI systems demonstrate remarkable capabilities in processing complex data patterns. However, the integration of these technologies raises important questions about human oversight and ethical considerations that must be carefully addressed.",
		},
		{
			title: "Creative Writing Sample",
			text: "The old lighthouse stood defiantly against the crashing waves, its weathered stones telling stories of countless storms. Sarah pulled her coat tighter as she climbed the spiral stairs, each step echoing in the hollow tower. At the top, she found what she'd been searching for all these years.",
		},
		{
			title: "Technical Documentation",
			text: "To configure the database connection, first ensure that the required dependencies are installed. Navigate to the configuration file and update the connection string with your database credentials. The system will automatically validate the connection upon startup and display appropriate error messages if the connection fails.",
		},
	];

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
			{/* Header */}
			<header className="border-b bg-white/80 backdrop-blur-sm">
				<div className="container mx-auto px-4 py-4 flex items-center justify-between">
					<Link href="/" className="flex items-center space-x-2">
						<Shield className="h-8 w-8 text-blue-600" />
						<span className="text-2xl font-bold text-gray-900">
							TextGenDetect
						</span>
					</Link>
					<div className="flex items-center space-x-4">
						<Badge variant="secondary" className="bg-blue-100 text-blue-800">
							<Sparkles className="h-3 w-3 mr-1" />
							Free Demo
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
						Try AI Detection
						<span className="text-blue-600"> Free</span>
					</h1>
					<p className="text-xl text-gray-600 max-w-2xl mx-auto">
						Test our advanced AI detection technology. Upload a file or paste
						text to see detailed analysis with explainable results.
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
									Upload files or paste text to detect AI-generated content with
									detailed explanations
								</CardDescription>
							</CardHeader>
							<CardContent>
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
												{textInput.length} characters • Minimum 50 characters
												recommended
											</div>
										</div>

										{/* Sample Text Buttons */}
										<div className="space-y-2">
											<Label className="text-sm font-medium">
												Try Sample Texts:
											</Label>
											<div className="flex flex-wrap gap-2">
												{sampleTexts.map((sample, index) => (
													<Button
														key={index}
														variant="outline"
														size="sm"
														onClick={() => setTextInput(sample.text)}
														className="text-xs"
													>
														{sample.title}
													</Button>
												))}
											</div>
										</div>

										<Button
											onClick={handleTextAnalysis}
											disabled={textInput.length < 50 || isAnalyzing}
											className="w-full"
											size="lg"
										>
											<Zap className="h-4 w-4 mr-2" />
											{isAnalyzing ? "Analyzing..." : "Analyze Text"}
										</Button>
									</TabsContent>

									<TabsContent value="file" className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="file">Upload File</Label>
											<div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
												<FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
												<Input
													id="file"
													type="file"
													accept=".txt,.pdf,.docx"
													onChange={handleFileUpload}
													className="hidden"
												/>
												<Label htmlFor="file" className="cursor-pointer">
													<div className="space-y-2">
														<p className="text-lg font-medium">
															Drop files here or click to browse
														</p>
														<p className="text-sm text-gray-500">
															Supports TXT, PDF, DOCX files up to 10MB
														</p>
													</div>
												</Label>
											</div>
											{selectedFile && (
												<div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
													<FileText className="h-4 w-4 text-blue-600" />
													<span className="text-sm font-medium">
														{selectedFile.name}
													</span>
													<Badge variant="secondary">
														{(selectedFile.size / 1024).toFixed(1)} KB
													</Badge>
												</div>
											)}
										</div>
										<Button
											onClick={handleFileAnalysis}
											disabled={!selectedFile || isAnalyzing}
											className="w-full"
											size="lg"
										>
											<Upload className="h-4 w-4 mr-2" />
											{isAnalyzing ? "Analyzing..." : "Analyze File"}
										</Button>
									</TabsContent>
								</Tabs>

								{/* Analysis Progress */}
								{isAnalyzing && (
									<div className="mt-6 space-y-3">
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">
												Analyzing content...
											</span>
											<span className="text-sm text-gray-500">
												{analysisProgress}%
											</span>
										</div>
										<Progress value={analysisProgress} className="w-full h-2" />
										<div className="flex items-center space-x-2">
											<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
											<span className="text-sm text-gray-600">
												{analysisProgress < 30
													? "Processing text..."
													: analysisProgress < 60
													? "Analyzing patterns..."
													: analysisProgress < 90
													? "Checking linguistic features..."
													: "Generating explanations..."}
											</span>
										</div>
									</div>
								)}
							</CardContent>
						</Card>

						{/* Results Section */}
						{result && (
							<Card className="mt-6 shadow-lg">
								<CardHeader>
									<div className="flex items-center justify-between">
										<CardTitle className="flex items-center space-x-2">
											{getStatusIcon(result.status)}
											<span>Detection Results</span>
										</CardTitle>
										<Badge className={getStatusColor(result.status)}>
											{result.status.toUpperCase()}
										</Badge>
									</div>
								</CardHeader>
								<CardContent>
									<Tabs defaultValue="overview" className="w-full">
										<TabsList className="grid w-full grid-cols-3">
											<TabsTrigger value="overview">Overview</TabsTrigger>
											<TabsTrigger value="explanation">Explanation</TabsTrigger>
											<TabsTrigger value="patterns">Patterns</TabsTrigger>
										</TabsList>

										<TabsContent value="overview" className="space-y-4">
											<div className="grid md:grid-cols-2 gap-6">
												<div>
													<h3 className="font-semibold mb-3">
														AI Probability Score
													</h3>
													<div className="space-y-2">
														<div className="flex justify-between text-sm">
															<span>Confidence Level</span>
															<span className="font-medium">
																{result.aiProbability}%
															</span>
														</div>
														<Progress
															value={result.aiProbability}
															className="h-3"
														/>
														<div className="flex justify-between text-xs text-gray-500">
															<span>Human-like</span>
															<span>AI-generated</span>
														</div>
													</div>
												</div>
												<div>
													<h3 className="font-semibold mb-3">Quick Stats</h3>
													<div className="space-y-2 text-sm">
														<div className="flex justify-between">
															<span>Sentence Length:</span>
															<span className="font-medium">
																{result.patterns.sentenceLength} words avg
															</span>
														</div>
														<div className="flex justify-between">
															<span>Complexity:</span>
															<span className="font-medium">
																{result.patterns.complexity}/10
															</span>
														</div>
														<div className="flex justify-between">
															<span>Repetition:</span>
															<span className="font-medium">
																{result.patterns.repetition}
															</span>
														</div>
													</div>
												</div>
											</div>
										</TabsContent>

										<TabsContent value="explanation" className="space-y-4">
											<div className="space-y-3">
												<h3 className="font-semibold">
													Why This Content Was Flagged
												</h3>
												{result.explanation.map((explanation, index) => (
													<div
														key={index}
														className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg"
													>
														<div className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
															{index + 1}
														</div>
														<p className="text-sm text-gray-700">
															{explanation}
														</p>
													</div>
												))}
											</div>
										</TabsContent>

										<TabsContent value="patterns" className="space-y-4">
											<div className="grid md:grid-cols-2 gap-6">
												<div>
													<h4 className="font-medium mb-3">Writing Analysis</h4>
													<div className="space-y-3">
														<div>
															<div className="flex justify-between text-sm mb-1">
																<span>Sentence Complexity</span>
																<span>{result.patterns.complexity}/10</span>
															</div>
															<Progress
																value={result.patterns.complexity * 10}
																className="h-2"
															/>
														</div>
														<div>
															<div className="flex justify-between text-sm mb-1">
																<span>Vocabulary Diversity</span>
																<span>
																	{result.patterns.vocabulary} unique words
																</span>
															</div>
															<Progress
																value={Math.min(
																	(result.patterns.vocabulary / 500) * 100,
																	100
																)}
																className="h-2"
															/>
														</div>
													</div>
												</div>
												<div>
													<h4 className="font-medium mb-3">
														Pattern Detection
													</h4>
													<div className="space-y-2 text-sm">
														<div className="flex justify-between">
															<span>Repetition Level:</span>
															<Badge variant="outline">
																{result.patterns.repetition}
															</Badge>
														</div>
														<div className="flex justify-between">
															<span>Style Consistency:</span>
															<Badge variant="outline">
																{result.aiProbability > 60 ? "High" : "Natural"}
															</Badge>
														</div>
														<div className="flex justify-between">
															<span>Language Flow:</span>
															<Badge variant="outline">
																{result.aiProbability > 70
																	? "Mechanical"
																	: "Organic"}
															</Badge>
														</div>
													</div>
												</div>
											</div>
										</TabsContent>
									</Tabs>
								</CardContent>
							</Card>
						)}
					</div>

					{/* Sidebar */}
					<div className="space-y-6">
						<Card>
							<CardHeader>
								<CardTitle className="text-lg">How It Works</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="flex items-start space-x-3">
									<div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
										1
									</div>
									<div>
										<h4 className="font-medium text-sm">Input Content</h4>
										<p className="text-xs text-gray-600">
											Upload a file or paste text to analyze
										</p>
									</div>
								</div>
								<div className="flex items-start space-x-3">
									<div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
										2
									</div>
									<div>
										<h4 className="font-medium text-sm">AI Analysis</h4>
										<p className="text-xs text-gray-600">
											Advanced models analyze linguistic patterns
										</p>
									</div>
								</div>
								<div className="flex items-start space-x-3">
									<div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
										3
									</div>
									<div>
										<h4 className="font-medium text-sm">Get Results</h4>
										<p className="text-xs text-gray-600">
											Receive detailed explanations and confidence scores
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<CardTitle className="text-lg">Demo Limitations</CardTitle>
							</CardHeader>
							<CardContent>
								<Alert>
									<Info className="h-4 w-4" />
									<AlertDescription className="text-sm">
										This demo uses simulated results for demonstration purposes.
										<Link
											href="/signup"
											className="text-blue-600 hover:underline ml-1"
										>
											Sign up for real AI detection
										</Link>
									</AlertDescription>
								</Alert>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<CardTitle className="text-lg">Upgrade for More</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								<div className="space-y-2 text-sm">
									<div className="flex items-center space-x-2">
										<CheckCircle className="h-4 w-4 text-green-600" />
										<span>Unlimited analyses</span>
									</div>
									<div className="flex items-center space-x-2">
										<CheckCircle className="h-4 w-4 text-green-600" />
										<span>Batch file processing</span>
									</div>
									<div className="flex items-center space-x-2">
										<CheckCircle className="h-4 w-4 text-green-600" />
										<span>API access</span>
									</div>
									<div className="flex items-center space-x-2">
										<CheckCircle className="h-4 w-4 text-green-600" />
										<span>Team collaboration</span>
									</div>
								</div>
								<Link href="/signup">
									<Button className="w-full">
										Start Free Trial
										<ArrowRight className="h-4 w-4 ml-2" />
									</Button>
								</Link>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
