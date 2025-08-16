import type { DatasetSample } from "./dataset-generator"

// Feature extraction functions
export function extractStylometricFeatures(text: string) {
  const words = text.split(/\s+/).filter((word) => word.length > 0)
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const chars = text.length
  const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size

  return {
    typeTokenRatio: uniqueWords / Math.max(words.length, 1),
    avgWordsPerSentence: words.length / Math.max(sentences.length, 1),
    avgWordLength: words.reduce((sum, word) => sum + word.length, 0) / Math.max(words.length, 1),
    punctuationDensity: (text.match(/[.!?,:;]/g) || []).length / chars,
    capitalLetterRatio: (text.match(/[A-Z]/g) || []).length / chars,
    digitRatio: (text.match(/\d/g) || []).length / chars,
    whitespaceRatio: (text.match(/\s/g) || []).length / chars,
    sentenceVariability: this.calculateSentenceVariability(sentences),
    vocabularyRichness: uniqueWords / Math.sqrt(words.length),
    readabilityScore: this.calculateReadability(text, words, sentences),
  }
}

export function extractLinguisticFeatures(text: string) {
  const words = text.split(/\s+/).filter((word) => word.length > 0)
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)

  return {
    functionWordRatio: this.countFunctionWords(words) / Math.max(words.length, 1),
    modalVerbCount: this.countModalVerbs(words),
    passiveVoiceCount: this.countPassiveVoice(text),
    complexSentenceRatio: this.countComplexSentences(sentences) / Math.max(sentences.length, 1),
    conjunctionDensity: this.countConjunctions(words) / Math.max(words.length, 1),
    pronounDensity: this.countPronouns(words) / Math.max(words.length, 1),
    adverbDensity: this.countAdverbs(words) / Math.max(words.length, 1),
  }
}

export function extractSemanticFeatures(text: string) {
  return {
    formalityScore: this.calculateFormality(text),
    sentimentPolarity: this.calculateSentiment(text),
    topicCoherence: this.calculateTopicCoherence(text),
    abstractnessScore: this.calculateAbstractness(text),
    technicalTermDensity: this.countTechnicalTerms(text),
    emotionalIntensity: this.calculateEmotionalIntensity(text),
  }
}

// ML Model implementations
export class LogisticRegressionModel {
  private weights: number[] = []
  private bias = 0
  private learningRate = 0.01
  private iterations = 1000

  constructor(config: { learningRate?: number; iterations?: number } = {}) {
    this.learningRate = config.learningRate || 0.01
    this.iterations = config.iterations || 1000
  }

  train(features: number[][], labels: number[]) {
    const numFeatures = features[0].length
    this.weights = new Array(numFeatures).fill(0)
    this.bias = 0

    for (let iter = 0; iter < this.iterations; iter++) {
      for (let i = 0; i < features.length; i++) {
        const prediction = this.sigmoid(this.predict(features[i]))
        const error = labels[i] - prediction

        // Update weights
        for (let j = 0; j < numFeatures; j++) {
          this.weights[j] += this.learningRate * error * features[i][j]
        }
        this.bias += this.learningRate * error
      }
    }
  }

  predict(features: number[]): number {
    let sum = this.bias
    for (let i = 0; i < features.length; i++) {
      sum += this.weights[i] * features[i]
    }
    return this.sigmoid(sum)
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x))
  }

  getWeights() {
    return { weights: this.weights, bias: this.bias }
  }
}

export class RandomForestModel {
  private trees: DecisionTree[] = []
  private numTrees = 100
  private maxDepth = 10

  constructor(config: { numTrees?: number; maxDepth?: number } = {}) {
    this.numTrees = config.numTrees || 100
    this.maxDepth = config.maxDepth || 10
  }

  train(features: number[][], labels: number[]) {
    this.trees = []

    for (let i = 0; i < this.numTrees; i++) {
      // Bootstrap sampling
      const { sampledFeatures, sampledLabels } = this.bootstrapSample(features, labels)

      const tree = new DecisionTree({ maxDepth: this.maxDepth })
      tree.train(sampledFeatures, sampledLabels)
      this.trees.push(tree)
    }
  }

  predict(features: number[]): number {
    const predictions = this.trees.map((tree) => tree.predict(features))
    return predictions.reduce((sum, pred) => sum + pred, 0) / predictions.length
  }

  getFeatureImportance(): number[] {
    // Simplified feature importance calculation
    const importance = new Array(this.trees[0]?.getFeatureCount() || 0).fill(0)

    this.trees.forEach((tree) => {
      const treeImportance = tree.getFeatureImportance()
      treeImportance.forEach((imp, idx) => {
        importance[idx] += imp / this.trees.length
      })
    })

    return importance
  }

  private bootstrapSample(features: number[][], labels: number[]) {
    const sampleSize = features.length
    const sampledFeatures: number[][] = []
    const sampledLabels: number[] = []

    for (let i = 0; i < sampleSize; i++) {
      const randomIndex = Math.floor(Math.random() * features.length)
      sampledFeatures.push(features[randomIndex])
      sampledLabels.push(labels[randomIndex])
    }

    return { sampledFeatures, sampledLabels }
  }
}

class DecisionTree {
  private root: TreeNode | null = null
  private maxDepth: number

  constructor(config: { maxDepth: number }) {
    this.maxDepth = config.maxDepth
  }

  train(features: number[][], labels: number[]) {
    this.root = this.buildTree(features, labels, 0)
  }

  predict(features: number[]): number {
    return this.root ? this.traverseTree(this.root, features) : 0
  }

  getFeatureCount(): number {
    return this.root?.featureCount || 0
  }

  getFeatureImportance(): number[] {
    // Simplified implementation
    return new Array(this.getFeatureCount()).fill(1 / this.getFeatureCount())
  }

  private buildTree(features: number[][], labels: number[], depth: number): TreeNode {
    // Simplified decision tree implementation
    const node = new TreeNode()
    node.featureCount = features[0]?.length || 0

    if (depth >= this.maxDepth || this.isPure(labels)) {
      node.prediction = this.majorityClass(labels)
      node.isLeaf = true
      return node
    }

    const { bestFeature, bestThreshold } = this.findBestSplit(features, labels)
    node.featureIndex = bestFeature
    node.threshold = bestThreshold

    const { leftFeatures, leftLabels, rightFeatures, rightLabels } = this.splitData(
      features,
      labels,
      bestFeature,
      bestThreshold,
    )

    if (leftFeatures.length > 0) {
      node.left = this.buildTree(leftFeatures, leftLabels, depth + 1)
    }
    if (rightFeatures.length > 0) {
      node.right = this.buildTree(rightFeatures, rightLabels, depth + 1)
    }

    return node
  }

  private traverseTree(node: TreeNode, features: number[]): number {
    if (node.isLeaf) {
      return node.prediction
    }

    if (features[node.featureIndex] <= node.threshold) {
      return node.left ? this.traverseTree(node.left, features) : 0
    } else {
      return node.right ? this.traverseTree(node.right, features) : 0
    }
  }

  private isPure(labels: number[]): boolean {
    return new Set(labels).size <= 1
  }

  private majorityClass(labels: number[]): number {
    const counts = labels.reduce(
      (acc, label) => {
        acc[label] = (acc[label] || 0) + 1
        return acc
      },
      {} as Record<number, number>,
    )

    return Object.entries(counts).reduce((a, b) => (counts[a[0]] > counts[b[0]] ? a : b))[0] as unknown as number
  }

  private findBestSplit(features: number[][], labels: number[]) {
    let bestGini = Number.POSITIVE_INFINITY
    let bestFeature = 0
    let bestThreshold = 0

    for (let featureIdx = 0; featureIdx < features[0].length; featureIdx++) {
      const values = features.map((f) => f[featureIdx]).sort((a, b) => a - b)

      for (let i = 0; i < values.length - 1; i++) {
        const threshold = (values[i] + values[i + 1]) / 2
        const gini = this.calculateGini(features, labels, featureIdx, threshold)

        if (gini < bestGini) {
          bestGini = gini
          bestFeature = featureIdx
          bestThreshold = threshold
        }
      }
    }

    return { bestFeature, bestThreshold }
  }

  private calculateGini(features: number[][], labels: number[], featureIdx: number, threshold: number): number {
    const { leftLabels, rightLabels } = this.splitLabels(features, labels, featureIdx, threshold)

    const totalSize = labels.length
    const leftSize = leftLabels.length
    const rightSize = rightLabels.length

    const leftGini = this.giniImpurity(leftLabels)
    const rightGini = this.giniImpurity(rightLabels)

    return (leftSize / totalSize) * leftGini + (rightSize / totalSize) * rightGini
  }

  private splitData(features: number[][], labels: number[], featureIdx: number, threshold: number) {
    const leftFeatures: number[][] = []
    const leftLabels: number[] = []
    const rightFeatures: number[][] = []
    const rightLabels: number[] = []

    for (let i = 0; i < features.length; i++) {
      if (features[i][featureIdx] <= threshold) {
        leftFeatures.push(features[i])
        leftLabels.push(labels[i])
      } else {
        rightFeatures.push(features[i])
        rightLabels.push(labels[i])
      }
    }

    return { leftFeatures, leftLabels, rightFeatures, rightLabels }
  }

  private splitLabels(features: number[][], labels: number[], featureIdx: number, threshold: number) {
    const leftLabels: number[] = []
    const rightLabels: number[] = []

    for (let i = 0; i < features.length; i++) {
      if (features[i][featureIdx] <= threshold) {
        leftLabels.push(labels[i])
      } else {
        rightLabels.push(labels[i])
      }
    }

    return { leftLabels, rightLabels }
  }

  private giniImpurity(labels: number[]): number {
    if (labels.length === 0) return 0

    const counts = labels.reduce(
      (acc, label) => {
        acc[label] = (acc[label] || 0) + 1
        return acc
      },
      {} as Record<number, number>,
    )

    let gini = 1
    for (const count of Object.values(counts)) {
      const probability = count / labels.length
      gini -= probability * probability
    }

    return gini
  }
}

class TreeNode {
  featureIndex = 0
  threshold = 0
  prediction = 0
  isLeaf = false
  left: TreeNode | null = null
  right: TreeNode | null = null
  featureCount = 0
}

// Training pipeline
export class MLTrainingPipeline {
  async trainModel(
    samples: DatasetSample[],
    config: {
      modelType: "logistic" | "randomForest" | "neural" | "ensemble"
      features: ("stylometric" | "linguistic" | "semantic")[]
      trainTestSplit: number
      hyperparameters: any
    },
  ) {
    // Extract features
    const features = samples.map((sample) => this.extractAllFeatures(sample.text, config.features))
    const labels = samples.map((sample) => (sample.isAI ? 1 : 0))

    // Split data
    const splitIndex = Math.floor(samples.length * config.trainTestSplit)
    const trainFeatures = features.slice(0, splitIndex)
    const trainLabels = labels.slice(0, splitIndex)
    const testFeatures = features.slice(splitIndex)
    const testLabels = labels.slice(splitIndex)

    // Train model
    let model: LogisticRegressionModel | RandomForestModel

    switch (config.modelType) {
      case "logistic":
        model = new LogisticRegressionModel(config.hyperparameters)
        break
      case "randomForest":
        model = new RandomForestModel(config.hyperparameters)
        break
      default:
        throw new Error(`Model type ${config.modelType} not implemented`)
    }

    model.train(trainFeatures, trainLabels)

    // Evaluate
    const trainPredictions = trainFeatures.map((f) => model.predict(f))
    const testPredictions = testFeatures.map((f) => model.predict(f))

    const trainMetrics = this.calculateMetrics(trainLabels, trainPredictions)
    const testMetrics = this.calculateMetrics(testLabels, testPredictions)

    return {
      model,
      trainMetrics,
      testMetrics,
      featureImportance: model instanceof RandomForestModel ? model.getFeatureImportance() : null,
    }
  }

  private extractAllFeatures(text: string, featureTypes: string[]): number[] {
    const allFeatures: number[] = []

    if (featureTypes.includes("stylometric")) {
      const stylometric = extractStylometricFeatures(text)
      allFeatures.push(...Object.values(stylometric))
    }

    if (featureTypes.includes("linguistic")) {
      const linguistic = extractLinguisticFeatures(text)
      allFeatures.push(...Object.values(linguistic))
    }

    if (featureTypes.includes("semantic")) {
      const semantic = extractSemanticFeatures(text)
      allFeatures.push(...Object.values(semantic))
    }

    return allFeatures
  }

  private calculateMetrics(actual: number[], predicted: number[]) {
    const threshold = 0.5
    const binaryPredicted = predicted.map((p) => (p >= threshold ? 1 : 0))

    let tp = 0,
      fp = 0,
      tn = 0,
      fn = 0

    for (let i = 0; i < actual.length; i++) {
      if (actual[i] === 1 && binaryPredicted[i] === 1) tp++
      else if (actual[i] === 0 && binaryPredicted[i] === 1) fp++
      else if (actual[i] === 0 && binaryPredicted[i] === 0) tn++
      else fn++
    }

    const accuracy = (tp + tn) / (tp + fp + tn + fn)
    const precision = tp / (tp + fp) || 0
    const recall = tp / (tp + fn) || 0
    const f1 = (2 * (precision * recall)) / (precision + recall) || 0

    return { accuracy, precision, recall, f1, tp, fp, tn, fn }
  }
}

// Helper functions (simplified implementations)
function calculateSentenceVariability(sentences: string[]): number {
  if (sentences.length < 2) return 0
  const lengths = sentences.map((s) => s.split(/\s+/).length)
  const mean = lengths.reduce((sum, len) => sum + len, 0) / lengths.length
  const variance = lengths.reduce((sum, len) => sum + Math.pow(len - mean, 2), 0) / lengths.length
  return Math.sqrt(variance)
}

function calculateReadability(text: string, words: string[], sentences: string[]): number {
  // Simplified Flesch Reading Ease
  const avgSentenceLength = words.length / sentences.length
  const avgSyllables = words.reduce((sum, word) => sum + countSyllables(word), 0) / words.length
  return 206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllables
}

function countSyllables(word: string): number {
  return Math.max(1, word.toLowerCase().match(/[aeiouy]+/g)?.length || 1)
}

function countFunctionWords(words: string[]): number {
  const functionWords = new Set([
    "the",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
  ])
  return words.filter((word) => functionWords.has(word.toLowerCase())).length
}

function countModalVerbs(words: string[]): number {
  const modals = new Set(["can", "could", "may", "might", "must", "shall", "should", "will", "would"])
  return words.filter((word) => modals.has(word.toLowerCase())).length
}

function countPassiveVoice(text: string): number {
  const passivePattern = /\b(was|were|is|are|been|being)\s+\w+ed\b/gi
  return (text.match(passivePattern) || []).length
}

function countComplexSentences(sentences: string[]): number {
  return sentences.filter((sentence) => sentence.includes(",") || sentence.includes(";") || sentence.includes(":"))
    .length
}

function countConjunctions(words: string[]): number {
  const conjunctions = new Set(["and", "but", "or", "nor", "for", "so", "yet", "because", "since", "although"])
  return words.filter((word) => conjunctions.has(word.toLowerCase())).length
}

function countPronouns(words: string[]): number {
  const pronouns = new Set(["i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them"])
  return words.filter((word) => pronouns.has(word.toLowerCase())).length
}

function countAdverbs(words: string[]): number {
  return words.filter((word) => word.toLowerCase().endsWith("ly")).length
}

function calculateFormality(text: string): number {
  const formalWords = ["therefore", "however", "furthermore", "consequently", "nevertheless"]
  const informalWords = ["yeah", "okay", "cool", "awesome", "totally"]

  const formalCount = formalWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )
  const informalCount = informalWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )

  return (formalCount - informalCount) / Math.max(text.split(/\s+/).length, 1)
}

function calculateSentiment(text: string): number {
  const positiveWords = ["good", "great", "excellent", "amazing", "wonderful", "fantastic"]
  const negativeWords = ["bad", "terrible", "awful", "horrible", "disappointing", "poor"]

  const positiveCount = positiveWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )
  const negativeCount = negativeWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )

  return (positiveCount - negativeCount) / Math.max(text.split(/\s+/).length, 1)
}

function calculateTopicCoherence(text: string): number {
  // Simplified topic coherence based on word repetition
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 3)
  const wordCounts = words.reduce(
    (counts, word) => {
      counts[word] = (counts[word] || 0) + 1
      return counts
    },
    {} as Record<string, number>,
  )

  const repeatedWords = Object.values(wordCounts).filter((count) => count > 1).length
  return repeatedWords / Math.max(Object.keys(wordCounts).length, 1)
}

function calculateAbstractness(text: string): number {
  const abstractWords = ["concept", "idea", "theory", "principle", "notion", "philosophy", "belief"]
  const concreteWords = ["table", "chair", "car", "house", "tree", "book", "computer"]

  const abstractCount = abstractWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )
  const concreteCount = concreteWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )

  return (abstractCount - concreteCount) / Math.max(text.split(/\s+/).length, 1)
}

function countTechnicalTerms(text: string): number {
  const technicalTerms = ["algorithm", "database", "framework", "implementation", "optimization", "architecture"]
  return technicalTerms.reduce(
    (count, term) => count + (text.toLowerCase().match(new RegExp(term, "g")) || []).length,
    0,
  )
}

function calculateEmotionalIntensity(text: string): number {
  const intensifiers = ["very", "extremely", "incredibly", "absolutely", "completely", "totally"]
  const emotionalWords = ["love", "hate", "excited", "angry", "sad", "happy", "frustrated", "delighted"]

  const intensifierCount = intensifiers.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )
  const emotionalCount = emotionalWords.reduce(
    (count, word) => count + (text.toLowerCase().match(new RegExp(word, "g")) || []).length,
    0,
  )

  return (intensifierCount + emotionalCount) / Math.max(text.split(/\s+/).length, 1)
}
