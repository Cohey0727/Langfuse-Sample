import { useState, useEffect, useCallback, useRef } from 'react'
import type { SourceEntry } from '../types/job'
import { getResearchSources } from '../api/client'

const POLL_INTERVAL = 3000

interface UseResearchSourcesReturn {
  readonly sources: readonly SourceEntry[]
  readonly error: string | null
}

export function useResearchSources(
  jobId: string,
  isActive: boolean,
): UseResearchSourcesReturn {
  const [sources, setSources] = useState<readonly SourceEntry[]>([])
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!jobId || !isActive) {
      stopPolling()
      return
    }

    setSources([])
    setError(null)

    const fetchSources = async () => {
      try {
        const data = await getResearchSources(jobId)
        setSources(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch sources')
        stopPolling()
      }
    }

    fetchSources()

    intervalRef.current = setInterval(fetchSources, POLL_INTERVAL)

    return stopPolling
  }, [jobId, isActive, stopPolling])

  return { sources, error }
}
