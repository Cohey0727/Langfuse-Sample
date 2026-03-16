import type { Job, CreateJobResponse, SourceEntry } from '../types/job'

const BASE = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(body.error || `Request failed: ${res.status}`)
  }

  return res.json() as Promise<T>
}

export function startResearch(params: {
  topic: string
  userContext?: string
  maxIterations?: number
  parentJobId?: string
  currentJobId?: string
}): Promise<CreateJobResponse> {
  return request<CreateJobResponse>('/research', {
    method: 'POST',
    body: JSON.stringify(params),
  })
}

export function getResearchJob(jobId: string): Promise<Job> {
  return request<Job>(`/research/${jobId}`)
}

export async function getResearchSources(jobId: string): Promise<readonly SourceEntry[]> {
  const res = await request<{ sources: SourceEntry[] }>(`/research/${jobId}/sources`)
  return res.sources
}

export interface ResearchThread {
  readonly root: Job
  readonly children: readonly Job[]
}

export async function getResearchThreads(): Promise<readonly ResearchThread[]> {
  const res = await request<{ threads: ResearchThread[] }>('/research')
  return res.threads
}
