import { getDb } from './client'
import type { Job, JobInput, JobProgress, JobStatus, NodeName, TokenUsage } from '../api/jobs/types'
import type { SearchResult } from '../tools/types'

interface JobRow {
  job_id: string
  status: string
  topic: string
  user_context: string
  max_iterations: number
  iteration_count: number
  completed_nodes: string[]
  active_nodes: string[]
  fact_count: number
  source_count: number
  parent_job_id: string | null
  result: string | null
  error: string | null
  token_usage: string
  created_at: string
  updated_at: string
}

function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

function parseTokenUsage(value: unknown): TokenUsage {
  const empty: TokenUsage = {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
    byModel: {},
  }
  if (!value || (typeof value === 'string' && value === '{}')) return empty
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as TokenUsage
    } catch {
      return empty
    }
  }
  if (typeof value === 'object') return value as TokenUsage
  return empty
}

function rowToJob(row: JobRow): Job {
  return {
    jobId: row.job_id,
    status: row.status as JobStatus,
    input: {
      topic: row.topic,
      userContext: row.user_context,
      maxIterations: row.max_iterations,
    },
    progress: {
      iterationCount: row.iteration_count,
      maxIterations: row.max_iterations,
      completedNodes: parseJsonArray(row.completed_nodes) as NodeName[],
      activeNodes: parseJsonArray(row.active_nodes) as NodeName[],
      factCount: row.fact_count,
      sourceCount: row.source_count,
    },
    parentJobId: row.parent_job_id,
    result: row.result,
    error: row.error,
    tokenUsage: parseTokenUsage(row.token_usage),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

export async function createJob(
  jobId: string,
  input: JobInput,
  parentJobId?: string,
): Promise<Job> {
  const sql = getDb()
  const [row] = await sql<JobRow[]>`
    INSERT INTO jobs (job_id, status, topic, user_context, max_iterations, parent_job_id)
    VALUES (${jobId}, 'queued', ${input.topic}, ${input.userContext}, ${input.maxIterations}, ${parentJobId ?? null})
    RETURNING *
  `
  return rowToJob(row)
}

export async function getJob(jobId: string): Promise<Job | undefined> {
  const sql = getDb()
  const [row] = await sql<JobRow[]>`
    SELECT * FROM jobs WHERE job_id = ${jobId}
  `
  return row ? rowToJob(row) : undefined
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<Job | undefined> {
  const sql = getDb()
  const [row] = await sql<JobRow[]>`
    UPDATE jobs SET status = ${status}, updated_at = NOW()
    WHERE job_id = ${jobId}
    RETURNING *
  `
  return row ? rowToJob(row) : undefined
}

export async function updateJobProgress(
  jobId: string,
  progress: Partial<JobProgress>,
): Promise<Job | undefined> {
  const sql = getDb()

  const [row] = await sql<JobRow[]>`
    UPDATE jobs SET
      iteration_count = COALESCE(${progress.iterationCount ?? null}, iteration_count),
      completed_nodes = COALESCE(${progress.completedNodes ? JSON.stringify(progress.completedNodes) : null}::jsonb, completed_nodes),
      active_nodes = COALESCE(${progress.activeNodes ? JSON.stringify(progress.activeNodes) : null}::jsonb, active_nodes),
      fact_count = COALESCE(${progress.factCount ?? null}, fact_count),
      source_count = COALESCE(${progress.sourceCount ?? null}, source_count),
      updated_at = NOW()
    WHERE job_id = ${jobId}
    RETURNING *
  `
  return row ? rowToJob(row) : undefined
}

export async function completeJob(jobId: string, result: string): Promise<Job | undefined> {
  const sql = getDb()
  const [row] = await sql<JobRow[]>`
    UPDATE jobs SET status = 'completed', result = ${result}, updated_at = NOW()
    WHERE job_id = ${jobId}
    RETURNING *
  `
  return row ? rowToJob(row) : undefined
}

export async function failJob(jobId: string, error: string): Promise<Job | undefined> {
  const sql = getDb()
  const [row] = await sql<JobRow[]>`
    UPDATE jobs SET status = 'failed', error = ${error}, updated_at = NOW()
    WHERE job_id = ${jobId}
    RETURNING *
  `
  return row ? rowToJob(row) : undefined
}

export async function updateJobTokenUsage(jobId: string, tokenUsage: TokenUsage): Promise<void> {
  const sql = getDb()
  await sql`
    UPDATE jobs SET token_usage = ${JSON.stringify(tokenUsage)}::jsonb, updated_at = NOW()
    WHERE job_id = ${jobId}
  `
}

export async function saveSearchResults(
  jobId: string,
  results: readonly SearchResult[],
  iteration: number,
): Promise<void> {
  const sql = getDb()
  if (results.length === 0) return

  const rows = results.map((r) => ({
    job_id: jobId,
    source: r.source,
    title: r.title,
    content: r.content,
    url: r.url,
    metadata: JSON.stringify(r.metadata),
    timestamp: r.timestamp,
    iteration,
  }))

  await sql`
    INSERT INTO search_results ${sql(rows, 'job_id', 'source', 'title', 'content', 'url', 'metadata', 'timestamp', 'iteration')}
  `
}

export async function saveExtractedFacts(
  jobId: string,
  facts: readonly { claim: string; source: string; confidence: number; category: string }[],
  iteration: number,
): Promise<void> {
  const sql = getDb()
  if (facts.length === 0) return

  const rows = facts.map((f) => ({
    job_id: jobId,
    claim: f.claim,
    source: f.source,
    confidence: f.confidence,
    category: f.category,
    iteration,
  }))

  await sql`
    INSERT INTO extracted_facts ${sql(rows, 'job_id', 'claim', 'source', 'confidence', 'category', 'iteration')}
  `
}

interface FactRow {
  claim: string
  source: string
  confidence: number
  category: string
}

export async function getParentJobContext(
  parentJobId: string,
): Promise<{ report: string; facts: readonly FactRow[] } | undefined> {
  const sql = getDb()

  const [job] = await sql<{ result: string | null }[]>`
    SELECT result FROM jobs WHERE job_id = ${parentJobId} AND status = 'completed'
  `
  if (!job?.result) return undefined

  const facts = await sql<FactRow[]>`
    SELECT claim, source, confidence, category
    FROM extracted_facts
    WHERE job_id = ${parentJobId}
    ORDER BY confidence DESC
    LIMIT 50
  `

  return { report: job.result, facts }
}

export interface SourceEntry {
  readonly source: string
  readonly title: string
  readonly url: string
  readonly iteration: number
  readonly createdAt: string
}

export async function getJobSources(jobId: string): Promise<readonly SourceEntry[]> {
  const sql = getDb()
  const rows = await sql<
    { source: string; title: string; url: string; iteration: number; created_at: string }[]
  >`
    SELECT source, title, url, iteration, created_at
    FROM search_results
    WHERE job_id = ${jobId}
    ORDER BY created_at DESC
  `
  return rows.map((r) => ({
    source: r.source,
    title: r.title,
    url: r.url,
    iteration: r.iteration,
    createdAt: new Date(r.created_at).toISOString(),
  }))
}

export async function getAllJobs(): Promise<readonly Job[]> {
  const sql = getDb()
  const rows = await sql<JobRow[]>`
    SELECT * FROM jobs ORDER BY created_at DESC
  `
  return rows.map(rowToJob)
}

export async function clearAllJobs(): Promise<void> {
  const sql = getDb()
  await sql`DELETE FROM jobs`
}
