import { useState, useEffect } from 'react'
import type { ResearchThread } from '../api/client'
import { getResearchThreads } from '../api/client'

interface UseResearchThreadsReturn {
  readonly threads: readonly ResearchThread[]
  readonly isLoading: boolean
  readonly error: string | null
  readonly refresh: () => void
}

export function useResearchThreads(): UseResearchThreadsReturn {
  const [threads, setThreads] = useState<readonly ResearchThread[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchThreads = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getResearchThreads()
      setThreads(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchThreads()
  }, [])

  return { threads, isLoading, error, refresh: fetchThreads }
}
