import { useCallback, useState } from 'react'
import { useLocation } from 'wouter'
import { Col } from '@components/atoms'
import { ResearchForm } from '@components/organisms'
import { startResearch } from '@api/client'
import styles from './HomePage.css'

export const HomePage = () => {
  const [, setLocation] = useLocation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = useCallback(
    async (topic: string, userContext: string, maxIterations: number) => {
      setIsSubmitting(true)
      setError(null)

      try {
        const response = await startResearch({ topic, userContext, maxIterations })
        setLocation(`/research/${response.jobId}`)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to start research')
      } finally {
        setIsSubmitting(false)
      }
    },
    [setLocation],
  )

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <Col gap="xl">
          {error && <div className={styles.errorBanner}>{error}</div>}
          <ResearchForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        </Col>
      </div>
    </div>
  )
}
