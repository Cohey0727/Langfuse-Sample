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
  getAllJobs: vi.fn(async () => [...mockJobs.values()]),
  clearAllJobs: vi.fn(async () => mockJobs.clear()),
}))

vi.mock('../../jobs/runner', () => ({
  executeResearchJob: vi.fn().mockResolvedValue(undefined),
}))

import { createApp } from '../../server'

const app = createApp()

function req(path: string, init?: RequestInit) {
  return app.request(path, init)
}

beforeEach(() => {
  mockJobs.clear()
})

describe('GET /api/health', () => {
  it('returns 200 with status ok', async () => {
    const res = await req('/api/health')
    expect(res.status).toBe(200)

    const body = await res.json()
    expect(body.status).toBe('ok')
    expect(body.timestamp).toBeDefined()
  })
})

describe('POST /api/research', () => {
  it('returns 202 with jobId on valid request', async () => {
    const res = await req('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'AAPL' }),
    })

    expect(res.status).toBe(202)
    const body = await res.json()
    expect(body.jobId).toBeDefined()
    expect(body.status).toBe('queued')
  })

  it('returns 400 on malformed JSON', async () => {
    const res = await req('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })

    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toBe('Invalid JSON body')
  })

  it('returns 400 on missing topic', async () => {
    const res = await req('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })

    expect(res.status).toBe(400)
  })
})

describe('GET /api/research/:id', () => {
  it('returns 404 for non-existent job', async () => {
    const res = await req('/api/research/nonexistent')
    expect(res.status).toBe(404)
  })

  it('returns job details after creation', async () => {
    const postRes = await req('/api/research', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'AAPL' }),
    })
    const { jobId } = await postRes.json()

    const res = await req(`/api/research/${jobId}`)
    expect(res.status).toBe(200)

    const body = await res.json()
    expect(body.jobId).toBe(jobId)
    expect(body.status).toBe('queued')
  })
})
