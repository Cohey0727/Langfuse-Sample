export type JobStatus = 'queued' | 'running' | 'completed' | 'failed'

export type NodeName =
  | 'queryPlanner'
  | 'webSearcher'
  | 'newsSearcher'
  | 'socialSearcher'
  | 'financeSearcher'
  | 'informationExtractor'
  | 'gapAnalyzer'
  | 'reportWriter'

export interface JobProgress {
  readonly iterationCount: number
  readonly maxIterations: number
  readonly completedNodes: readonly NodeName[]
  readonly activeNodes: readonly NodeName[]
  readonly factCount: number
  readonly sourceCount: number
}

export interface JobInput {
  readonly topic: string
  readonly userContext: string
  readonly maxIterations: number
}

export interface Job {
  readonly jobId: string
  readonly status: JobStatus
  readonly input: JobInput
  readonly progress: JobProgress
  readonly parentJobId: string | null
  readonly result: string | null
  readonly error: string | null
  readonly createdAt: string
  readonly updatedAt: string
}
