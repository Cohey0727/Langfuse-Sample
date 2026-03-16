import { useState, useCallback } from 'react'
import { useParams, useLocation } from 'wouter'
import { useResearchJob } from '@hooks/useResearchJob'
import { useResearchSources } from '@hooks/useResearchSources'
import type { Job, NodeName, SourceEntry } from '../../../types/job'
import { Col, Row, Button, Textarea, Badge } from '@components/atoms'
import { SplitPane } from '@components/molecules'
import { ProgressTracker, ReportViewer } from '@components/organisms'
import { startResearch } from '@api/client'
import styles from './ResearchPage.css'

const NODE_LABELS: Record<NodeName, string> = {
  queryPlanner: 'Query Planner',
  webSearcher: 'Web Search',
  newsSearcher: 'News Search',
  socialSearcher: 'Social Search',
  financeSearcher: 'Finance Search',
  informationExtractor: 'Info Extractor',
  gapAnalyzer: 'Gap Analyzer',
  reportWriter: 'Report Writer',
}

const NODE_DESCRIPTIONS: Record<NodeName, string> = {
  queryPlanner: 'Generating search queries for your topic...',
  webSearcher: 'Searching the web for relevant information...',
  newsSearcher: 'Scanning latest news articles...',
  socialSearcher: 'Checking Reddit and Bluesky discussions...',
  financeSearcher: 'Fetching financial data from Polygon & FMP...',
  informationExtractor: 'Extracting key facts from collected data...',
  gapAnalyzer: 'Analyzing information gaps...',
  reportWriter: 'Writing the final research report...',
}

const SOURCE_ICONS: Record<string, string> = {
  tavily: 'WEB',
  brave: 'WEB',
  thenewsapi: 'NEWS',
  reddit: 'SOCIAL',
  bluesky: 'SOCIAL',
  polygon: 'FIN',
  fmp: 'FIN',
}

interface ResearchStatusProps {
  readonly job: Job
  readonly sources: readonly SourceEntry[]
}

const ResearchStatus = ({ job, sources }: ResearchStatusProps) => {
  const { progress, status } = job
  const activeNodes = progress.activeNodes ?? []
  const completedCount = (progress.completedNodes ?? []).length

  const currentDescription =
    activeNodes.length > 0
      ? NODE_DESCRIPTIONS[activeNodes[0]]
      : status === 'queued'
        ? 'Waiting in queue...'
        : 'Processing...'

  return (
    <div className={styles.statusContainer}>
      <Col gap="xl">
        <Col gap="sm" align="center">
          <div className={styles.statusSpinner} />
          <span className={styles.statusTitle}>
            {status === 'queued' ? 'Queued' : 'Researching...'}
          </span>
          <span className={styles.statusDescription}>{currentDescription}</span>
        </Col>

        {activeNodes.length > 0 && (
          <Row gap="sm" wrap className={styles.statusBadges}>
            {activeNodes.map((node) => (
              <Badge key={node} status="active">
                {NODE_LABELS[node]}
              </Badge>
            ))}
          </Row>
        )}

        <Row gap="xl" align="center" justify="center">
          <Col align="center" gap="xs">
            <span className={styles.statusStatLabel}>Iteration</span>
            <span className={styles.statusStatValue}>
              {progress.iterationCount} / {progress.maxIterations}
            </span>
          </Col>
          <Col align="center" gap="xs">
            <span className={styles.statusStatLabel}>Facts</span>
            <span className={styles.statusStatValue}>{progress.factCount}</span>
          </Col>
          <Col align="center" gap="xs">
            <span className={styles.statusStatLabel}>Sources</span>
            <span className={styles.statusStatValue}>{progress.sourceCount}</span>
          </Col>
          <Col align="center" gap="xs">
            <span className={styles.statusStatLabel}>Nodes</span>
            <span className={styles.statusStatValue}>{completedCount} / 8</span>
          </Col>
          {job.tokenUsage.totalTokens > 0 && (
            <Col align="center" gap="xs">
              <span className={styles.statusStatLabel}>Tokens</span>
              <span className={styles.statusStatValue}>
                {job.tokenUsage.totalTokens >= 1000
                  ? `${(job.tokenUsage.totalTokens / 1000).toFixed(1)}K`
                  : job.tokenUsage.totalTokens}
              </span>
            </Col>
          )}
        </Row>

        {sources.length > 0 && (
          <Col gap="sm" className={styles.sourcesFeed}>
            <span className={styles.sourcesFeedTitle}>Sources collected</span>
            <div className={styles.sourcesList}>
              {sources.map((s, i) => (
                <div key={`${s.url}-${i}`} className={styles.sourceItem}>
                  <span className={styles.sourceTag}>
                    {SOURCE_ICONS[s.source] ?? s.source.toUpperCase()}
                  </span>
                  <Col gap="xs" className={styles.sourceContent}>
                    <span className={styles.sourceTitle}>{s.title}</span>
                    <span className={styles.sourceUrl}>{s.url}</span>
                  </Col>
                </div>
              ))}
            </div>
          </Col>
        )}
      </Col>
    </div>
  )
}

export const ResearchPage = () => {
  const { jobId } = useParams<{ jobId: string }>()
  const [, setLocation] = useLocation()
  const { job, error } = useResearchJob(jobId)
  const [followUpQuestion, setFollowUpQuestion] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const hasReport = job?.status === 'completed' && job.result
  const isRunning = job?.status === 'queued' || job?.status === 'running'
  const { sources } = useResearchSources(jobId, isRunning)

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      if (!followUpQuestion.trim() || !job) return

      setIsSubmitting(true)
      try {
        const response = await startResearch({
          topic: followUpQuestion.trim(),
          maxIterations: job.input.maxIterations,
          currentJobId: job.jobId,
        })
        setFollowUpQuestion('')
        setLocation(`/research/${response.jobId}`)
      } catch {
        // Error handled by polling
      } finally {
        setIsSubmitting(false)
      }
    },
    [followUpQuestion, job, setLocation],
  )

  return (
    <SplitPane direction="row" defaultSize={420} minSize={320} maxSize={600}>
      <div className={styles.leftPanel}>
        <Col gap="xl">
          {error && <div className={styles.errorBanner}>{error}</div>}

          {isRunning && job && <ProgressTracker job={job} />}

          {job?.status === 'failed' && (
            <Col gap="md">
              <div className={styles.errorBanner}>Research failed: {job.error}</div>
              <Button variant="secondary" size="sm" onClick={() => setLocation('/')}>
                Try Again
              </Button>
            </Col>
          )}

          {hasReport && (
            <Col gap="lg">
              <ProgressTracker job={job} />

              <Col as="form" gap="md" onSubmit={handleSubmit}>
                <Textarea
                  id="nextQuery"
                  label="Next Question"
                  value={followUpQuestion}
                  onChange={(e) => setFollowUpQuestion(e.target.value)}
                  placeholder="Follow-up or new topic — AI will decide automatically"
                  disabled={isSubmitting}
                  rows={3}
                />
                <Button
                  type="submit"
                  size="sm"
                  loading={isSubmitting}
                  disabled={!followUpQuestion.trim()}
                >
                  Research
                </Button>
              </Col>
            </Col>
          )}
        </Col>
      </div>

      <div className={styles.rightPanel}>
        {hasReport ? (
          <div className={styles.rightContent}>
            <ReportViewer markdown={job.result!} />
          </div>
        ) : isRunning && job ? (
          <ResearchStatus job={job} sources={sources} />
        ) : (
          <div className={styles.emptyPanel}>Waiting for research to start...</div>
        )}
      </div>
    </SplitPane>
  )
}
