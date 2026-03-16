import { useLocation } from 'wouter'
import { useResearchThreads } from '@hooks/useResearchThreads'
import type { Job, TokenUsage } from '../../../types/job'
import type { ResearchThread } from '@api/client'
import { Col, Row, Card, Badge, Button } from '@components/atoms'
import styles from './HistoryPage.css'

const STATUS_COLORS: Record<string, string> = {
  completed: '#16a34a',
  running: '#2563eb',
  queued: '#f59e0b',
  failed: '#dc2626',
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function formatCost(cost: number): string {
  if (cost === 0) return ''
  if (cost < 0.01) return `$${cost.toFixed(4)}`
  return `$${cost.toFixed(2)}`
}

function getThreadTokenUsage(thread: ResearchThread): TokenUsage {
  const allJobs = [thread.root, ...thread.children]
  return allJobs.reduce<TokenUsage>(
    (acc, job) => ({
      promptTokens: acc.promptTokens + (job.tokenUsage?.promptTokens ?? 0),
      completionTokens: acc.completionTokens + (job.tokenUsage?.completionTokens ?? 0),
      totalTokens: acc.totalTokens + (job.tokenUsage?.totalTokens ?? 0),
      estimatedCost: acc.estimatedCost + (job.tokenUsage?.estimatedCost ?? 0),
      byModel: {},
    }),
    { promptTokens: 0, completionTokens: 0, totalTokens: 0, estimatedCost: 0, byModel: {} },
  )
}

function getResultPreview(job: Job): string {
  if (!job.result) return ''
  // Strip markdown headers and get first meaningful line
  const lines = job.result
    .split('\n')
    .map((l) => l.replace(/^#+\s*/, '').trim())
    .filter((l) => l.length > 20)
  return lines[0] ?? ''
}

export const HistoryPage = () => {
  const [, setLocation] = useLocation()
  const { threads, isLoading, error } = useResearchThreads()

  const handleNavigate = (jobId: string) => {
    setLocation(`/research/${jobId}`)
  }

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>Loading research history...</div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        <Col gap="xl">
          <Row justify="space-between" align="center">
            <span className={styles.pageTitle}>Research History</span>
            <Button variant="secondary" size="sm" onClick={() => setLocation('/')}>
              New Research
            </Button>
          </Row>

          {error && <div className={styles.errorBanner}>{error}</div>}

          {threads.length === 0 && !error && (
            <div className={styles.emptyState}>
              No research history yet. Start your first research!
            </div>
          )}

          {threads.map((thread) => {
            const root = thread.root
            const children = thread.children
            const latestJob = children.length > 0 ? children[children.length - 1] : root
            const threadUsage = getThreadTokenUsage(thread)

            return (
              <Card
                key={root.jobId}
                padding="md"
                className={styles.threadCard}
                onClick={() => handleNavigate(latestJob.jobId)}
              >
                <Col gap="md">
                  <div className={styles.threadHeader}>
                    <Col gap="xs">
                      <span className={styles.threadTopic}>{root.input.topic}</span>
                      {root.input.userContext && (
                        <span className={styles.threadContext}>{root.input.userContext}</span>
                      )}
                    </Col>
                    <Badge
                      status={
                        latestJob.status === 'completed'
                          ? 'completed'
                          : latestJob.status === 'failed'
                            ? 'error'
                            : latestJob.status === 'running'
                              ? 'active'
                              : 'pending'
                      }
                    >
                      {latestJob.status}
                    </Badge>
                  </div>

                  <div className={styles.threadMeta}>
                    <span className={styles.metaItem}>
                      <span
                        className={styles.statusDot}
                        style={{ backgroundColor: STATUS_COLORS[latestJob.status] ?? '#94a3b8' }}
                      />
                      <span className={styles.metaValue}>{formatDate(root.createdAt)}</span>
                    </span>
                    <span className={styles.metaItem}>
                      Facts: <span className={styles.metaValue}>{root.progress.factCount}</span>
                    </span>
                    <span className={styles.metaItem}>
                      Sources: <span className={styles.metaValue}>{root.progress.sourceCount}</span>
                    </span>
                    {threadUsage.totalTokens > 0 && (
                      <span className={styles.metaItem}>
                        Tokens: <span className={styles.metaValue}>{formatTokens(threadUsage.totalTokens)}</span>
                      </span>
                    )}
                    {threadUsage.estimatedCost > 0 && (
                      <span className={styles.metaCost}>
                        {formatCost(threadUsage.estimatedCost)}
                      </span>
                    )}
                    {children.length > 0 && (
                      <span className={styles.threadCount}>
                        +{children.length} follow-up{children.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {children.length > 0 && (
                    <div className={styles.chatTimeline}>
                      <Col gap="md">
                        {children.map((child) => (
                          <div
                            key={child.jobId}
                            className={styles.chatMessage}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleNavigate(child.jobId)
                            }}
                          >
                            <Col gap="xs">
                              <span className={styles.chatQuery}>{child.input.topic}</span>
                              <span className={styles.chatMeta}>{formatDate(child.createdAt)}</span>
                              {child.result && (
                                <span className={styles.chatPreview}>
                                  {getResultPreview(child)}
                                </span>
                              )}
                            </Col>
                          </div>
                        ))}
                      </Col>
                    </div>
                  )}
                </Col>
              </Card>
            )
          })}
        </Col>
      </div>
    </div>
  )
}
