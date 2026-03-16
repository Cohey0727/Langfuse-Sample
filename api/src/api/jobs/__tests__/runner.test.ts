import { describe, it, expect, beforeEach, vi } from 'vitest'

const mockJobs = new Map<string, Record<string, unknown>>()

vi.mock('../../../db/repository', () => ({
  createJob: vi.fn(async (jobId: string, input: Record<string, unknown>) => {
    const job = {
      jobId,
      status: 'queued',
      input,
      progress: {
        iterationCount: 0,
        maxIterations: input.maxIterations,
        completedNodes: [],
        activeNodes: [],
        factCount: 0,
        sourceCount: 0,
      },
      result: null,
      error: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockJobs.set(jobId, job)
    return job
  }),
  getJob: vi.fn(async (jobId: string) => mockJobs.get(jobId)),
  updateJobStatus: vi.fn(async (jobId: string, status: string) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const updated = { ...job, status }
    mockJobs.set(jobId, updated)
    return updated
  }),
  updateJobProgress: vi.fn(async (jobId: string, progress: Record<string, unknown>) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const prev = job.progress as Record<string, unknown>
    const updated = { ...job, progress: { ...prev, ...progress } }
    mockJobs.set(jobId, updated)
    return updated
  }),
  completeJob: vi.fn(async (jobId: string, result: string) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const updated = { ...job, status: 'completed', result }
    mockJobs.set(jobId, updated)
    return updated
  }),
  failJob: vi.fn(async (jobId: string, error: string) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const updated = { ...job, status: 'failed', error }
    mockJobs.set(jobId, updated)
    return updated
  }),
  getAllJobs: vi.fn(async () => [...mockJobs.values()]),
  clearAllJobs: vi.fn(async () => mockJobs.clear()),
  saveSearchResults: vi.fn(async () => {}),
  saveExtractedFacts: vi.fn(async () => {}),
  updateJobTokenUsage: vi.fn(async () => {}),
}))

vi.mock('../../../graph/index', () => ({
  buildResearchGraph: vi.fn(() => ({
    stream: vi.fn().mockResolvedValue(
      (async function* () {
        yield { queryPlanner: { iterationCount: 1, researchPlan: { queries: [] } } }
        yield { webSearcher: { searchResults: [{ source: 'web' }, { source: 'web2' }] } }
        yield { newsSearcher: { searchResults: [{ source: 'news' }] } }
        yield { socialSearcher: { searchResults: [] } }
        yield { financeSearcher: { searchResults: [{ source: 'finance' }] } }
        yield {
          informationExtractor: {
            extractedFacts: [{ claim: 'fact1' }, { claim: 'fact2' }],
          },
        }
        yield { gapAnalyzer: { gaps: [] } }
        yield { reportWriter: { finalReport: '# AAPL Report\n\nGreat stock.' } }
      })(),
    ),
  })),
}))

vi.mock('../../../observability/langfuse', () => ({
  createTrace: vi.fn(),
  flushLangfuse: vi.fn().mockResolvedValue(undefined),
}))

import { createJob, getJob } from '../store'
import { executeResearchJob } from '../runner'

beforeEach(() => {
  mockJobs.clear()
})

describe('executeResearchJob', () => {
  it('processes stream events and completes job', async () => {
    await createJob('job-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })

    await executeResearchJob('job-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })

    const job = await getJob('job-1')
    expect(job?.status).toBe('completed')
    expect(job?.result).toBe('# AAPL Report\n\nGreat stock.')
    expect((job?.progress as any).completedNodes).toContain('reportWriter')
    expect((job?.progress as any).iterationCount).toBe(1)
  })

  it('sets failed status on error', async () => {
    const { buildResearchGraph } = await import('../../../graph/index')
    vi.mocked(buildResearchGraph).mockReturnValueOnce({
      stream: vi.fn().mockRejectedValue(new Error('LLM timeout')),
    } as never)

    await createJob('job-2', { topic: 'FAIL', userContext: '', maxIterations: 4 })
    await executeResearchJob('job-2', { topic: 'FAIL', userContext: '', maxIterations: 4 })

    const job = await getJob('job-2')
    expect(job?.status).toBe('failed')
    expect(job?.error).toBe('LLM timeout')
  })
})
