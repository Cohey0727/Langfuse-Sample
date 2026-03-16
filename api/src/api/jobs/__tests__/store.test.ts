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
    const updated = { ...job, status, updatedAt: new Date().toISOString() }
    mockJobs.set(jobId, updated)
    return updated
  }),
  updateJobProgress: vi.fn(async (jobId: string, progress: Record<string, unknown>) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const prev = job.progress as Record<string, unknown>
    const updated = {
      ...job,
      progress: { ...prev, ...progress },
      updatedAt: new Date().toISOString(),
    }
    mockJobs.set(jobId, updated)
    return updated
  }),
  completeJob: vi.fn(async (jobId: string, result: string) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const updated = { ...job, status: 'completed', result, updatedAt: new Date().toISOString() }
    mockJobs.set(jobId, updated)
    return updated
  }),
  failJob: vi.fn(async (jobId: string, error: string) => {
    const job = mockJobs.get(jobId)
    if (!job) return undefined
    const updated = { ...job, status: 'failed', error, updatedAt: new Date().toISOString() }
    mockJobs.set(jobId, updated)
    return updated
  }),
  getAllJobs: vi.fn(async () => [...mockJobs.values()]),
  clearAllJobs: vi.fn(async () => mockJobs.clear()),
}))

import {
  createJob,
  getJob,
  updateJobStatus,
  updateJobProgress,
  completeJob,
  failJob,
  getAllJobs,
} from '../store'

beforeEach(async () => {
  mockJobs.clear()
})

describe('createJob', () => {
  it('creates a job with queued status', async () => {
    const job = await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    expect(job.jobId).toBe('test-1')
    expect(job.status).toBe('queued')
    expect(job.input.topic).toBe('AAPL')
  })
})

describe('getJob', () => {
  it('returns undefined for non-existent job', async () => {
    expect(await getJob('nonexistent')).toBeUndefined()
  })

  it('returns the job after creation', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    const job = await getJob('test-1')
    expect(job?.jobId).toBe('test-1')
  })
})

describe('updateJobStatus', () => {
  it('updates status', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    const updated = await updateJobStatus('test-1', 'running')
    expect(updated?.status).toBe('running')
  })
})

describe('updateJobProgress', () => {
  it('merges progress fields', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    await updateJobProgress('test-1', { iterationCount: 1 })
    await updateJobProgress('test-1', { factCount: 10 })

    const job = await getJob('test-1')
    expect(job?.progress.iterationCount).toBe(1)
    expect(job?.progress.factCount).toBe(10)
  })
})

describe('completeJob', () => {
  it('sets status to completed and stores result', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    const completed = await completeJob('test-1', '# Report')
    expect(completed?.status).toBe('completed')
    expect(completed?.result).toBe('# Report')
  })
})

describe('failJob', () => {
  it('sets status to failed and stores error', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    const failed = await failJob('test-1', 'Something went wrong')
    expect(failed?.status).toBe('failed')
    expect(failed?.error).toBe('Something went wrong')
  })
})

describe('getAllJobs', () => {
  it('returns all jobs', async () => {
    await createJob('test-1', { topic: 'AAPL', userContext: '', maxIterations: 4 })
    await createJob('test-2', { topic: 'TSLA', userContext: '', maxIterations: 2 })
    const all = await getAllJobs()
    expect(all).toHaveLength(2)
  })
})
