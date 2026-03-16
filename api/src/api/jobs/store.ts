import type { Job, JobInput, JobProgress, JobStatus, TokenUsage } from './types'
import * as repo from '../../db/repository'

export async function createJob(
  jobId: string,
  input: JobInput,
  parentJobId?: string,
): Promise<Job> {
  return repo.createJob(jobId, input, parentJobId)
}

export async function getJob(jobId: string): Promise<Job | undefined> {
  return repo.getJob(jobId)
}

export async function updateJobStatus(jobId: string, status: JobStatus): Promise<Job | undefined> {
  return repo.updateJobStatus(jobId, status)
}

export async function updateJobProgress(
  jobId: string,
  progress: Partial<JobProgress>,
): Promise<Job | undefined> {
  return repo.updateJobProgress(jobId, progress)
}

export async function completeJob(jobId: string, result: string): Promise<Job | undefined> {
  return repo.completeJob(jobId, result)
}

export async function failJob(jobId: string, error: string): Promise<Job | undefined> {
  return repo.failJob(jobId, error)
}

export async function getAllJobs(): Promise<readonly Job[]> {
  return repo.getAllJobs()
}

export async function updateJobTokenUsage(jobId: string, tokenUsage: TokenUsage): Promise<void> {
  return repo.updateJobTokenUsage(jobId, tokenUsage)
}

export async function clearAllJobs(): Promise<void> {
  return repo.clearAllJobs()
}
