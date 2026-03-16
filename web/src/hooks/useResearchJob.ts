import { useState, useEffect, useCallback, useRef } from 'react'
import type { Job } from '../types/job'
import { getResearchJob } from '../api/client'

const POLL_INTERVAL = 2000

interface UseResearchJobReturn {
  readonly job: Job | null
  readonly error: string | null
}

export function useResearchJob(jobId: string): UseResearchJobReturn {
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!jobId) return

    setJob(null)
    setError(null)

    const fetchJob = async () => {
      try {
        const data = await getResearchJob(jobId)
        setJob(data)
        if (data.status === 'completed' || data.status === 'failed') {
          stopPolling()
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch job')
        stopPolling()
      }
    }

    fetchJob()

    intervalRef.current = setInterval(fetchJob, POLL_INTERVAL)

    return stopPolling
  }, [jobId, stopPolling])

  return { job, error }
}
