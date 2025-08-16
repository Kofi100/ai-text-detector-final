interface BatchRequest<T> {
  id: string
  data: T
  priority: number
  timestamp: number
  resolve: (result: any) => void
  reject: (error: any) => void
}

interface BatchProcessorOptions {
  maxBatchSize: number
  maxWaitTime: number
  maxConcurrentBatches: number
  costPerRequest: number
}

export class BatchProcessor<T, R> {
  private queue: BatchRequest<T>[] = []
  private processing = false
  private activeBatches = 0
  private options: BatchProcessorOptions
  private stats = {
    totalRequests: 0,
    totalBatches: 0,
    totalCostSaved: 0,
    averageBatchSize: 0,
  }

  constructor(
    private processBatch: (items: T[]) => Promise<R[]>,
    options: Partial<BatchProcessorOptions> = {},
  ) {
    this.options = {
      maxBatchSize: 10,
      maxWaitTime: 2000, // 2 seconds
      maxConcurrentBatches: 3,
      costPerRequest: 0.001, // $0.001 per request
      ...options,
    }

    // Start processing loop
    this.startProcessing()
  }

  async add(data: T, priority = 0): Promise<R> {
    return new Promise((resolve, reject) => {
      const request: BatchRequest<T> = {
        id: Math.random().toString(36).substr(2, 9),
        data,
        priority,
        timestamp: Date.now(),
        resolve,
        reject,
      }

      // Insert based on priority
      const insertIndex = this.queue.findIndex((req) => req.priority < priority)
      if (insertIndex === -1) {
        this.queue.push(request)
      } else {
        this.queue.splice(insertIndex, 0, request)
      }

      this.stats.totalRequests++
    })
  }

  private async startProcessing(): Promise<void> {
    if (this.processing) return
    this.processing = true

    while (true) {
      if (this.queue.length === 0) {
        await new Promise((resolve) => setTimeout(resolve, 100))
        continue
      }

      if (this.activeBatches >= this.options.maxConcurrentBatches) {
        await new Promise((resolve) => setTimeout(resolve, 100))
        continue
      }

      const shouldProcess =
        this.queue.length >= this.options.maxBatchSize ||
        (this.queue.length > 0 && Date.now() - this.queue[0].timestamp > this.options.maxWaitTime)

      if (shouldProcess) {
        await this.processBatchFromQueue()
      } else {
        await new Promise((resolve) => setTimeout(resolve, 100))
      }
    }
  }

  private async processBatchFromQueue(): Promise<void> {
    const batchSize = Math.min(this.queue.length, this.options.maxBatchSize)
    const batch = this.queue.splice(0, batchSize)

    if (batch.length === 0) return

    this.activeBatches++
    this.stats.totalBatches++
    this.stats.averageBatchSize =
      (this.stats.averageBatchSize * (this.stats.totalBatches - 1) + batch.length) / this.stats.totalBatches

    // Calculate cost savings from batching
    const individualCost = batch.length * this.options.costPerRequest
    const batchCost = this.options.costPerRequest * 0.7 // 30% discount for batching
    this.stats.totalCostSaved += individualCost - batchCost

    try {
      const data = batch.map((req) => req.data)
      const results = await this.processBatch(data)

      // Resolve all requests in the batch
      batch.forEach((request, index) => {
        if (results[index] !== undefined) {
          request.resolve(results[index])
        } else {
          request.reject(new Error("No result for request"))
        }
      })
    } catch (error) {
      // Reject all requests in the batch
      batch.forEach((request) => {
        request.reject(error)
      })
    } finally {
      this.activeBatches--
    }
  }

  getStats() {
    return {
      ...this.stats,
      queueLength: this.queue.length,
      activeBatches: this.activeBatches,
      efficiency: this.stats.totalRequests > 0 ? this.stats.averageBatchSize / this.options.maxBatchSize : 0,
    }
  }

  clear(): void {
    // Reject all pending requests
    this.queue.forEach((request) => {
      request.reject(new Error("Batch processor cleared"))
    })
    this.queue = []
  }
}

// Text similarity for intelligent deduplication
export function calculateTextSimilarity(text1: string, text2: string): number {
  const words1 = new Set(text1.toLowerCase().split(/\s+/))
  const words2 = new Set(text2.toLowerCase().split(/\s+/))

  const intersection = new Set([...words1].filter((word) => words2.has(word)))
  const union = new Set([...words1, ...words2])

  return union.size > 0 ? intersection.size / union.size : 0
}

// Deduplication helper
export function findSimilarTexts(newText: string, existingTexts: string[], threshold = 0.8): string[] {
  return existingTexts.filter((text) => calculateTextSimilarity(newText, text) > threshold)
}
