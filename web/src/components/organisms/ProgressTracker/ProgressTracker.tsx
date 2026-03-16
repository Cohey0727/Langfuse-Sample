import type { Job, NodeName, TokenUsage } from '../../../types/job'
import { Col, Row, Badge, Card } from '@components/atoms'
import styles from './ProgressTracker.css'

function formatTokenCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

function formatCost(cost: number): string {
  if (cost < 0.01) return `$${cost.toFixed(4)}`
  return `$${cost.toFixed(2)}`
}

const MODEL_SHORT_NAMES: Record<string, string> = {
  'gemini-2.5-flash-lite': 'Gemini Flash',
  'deepseek-chat': 'DeepSeek',
  'claude-sonnet-4-6-20250514': 'Claude Sonnet',
}

const ALL_NODES: readonly NodeName[] = [
  'queryPlanner',
  'webSearcher',
  'newsSearcher',
  'socialSearcher',
  'financeSearcher',
  'informationExtractor',
  'gapAnalyzer',
  'reportWriter',
]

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

interface ProgressTrackerProps {
  readonly job: Job
}

export const ProgressTracker = ({ job }: ProgressTrackerProps) => {
  const { progress, status } = job
  const completedSet = new Set(progress.completedNodes ?? [])
  const activeSet = new Set(progress.activeNodes ?? [])

  const progressPercent =
    progress.maxIterations > 0
      ? Math.round((progress.iterationCount / progress.maxIterations) * 100)
      : 0

  return (
    <Card padding="md" className={styles.root}>
      <Col gap="lg">
        <Row justify="space-between" align="center">
          <span className={styles.statusLabel}>
            {status === 'running' ? 'Researching...' : status === 'queued' ? 'Queued' : 'Complete'}
          </span>
          <span className={styles.iterationLabel}>
            Iteration {progress.iterationCount} / {progress.maxIterations}
          </span>
        </Row>

        <div className={styles.progressBar}>
          {status === 'running' && progressPercent === 0 ? (
            <div className={styles.progressIndeterminate} />
          ) : (
            <div className={styles.progressFill} style={{ width: `${progressPercent}%` }} />
          )}
        </div>

        <Row gap="sm" wrap>
          {ALL_NODES.map((node) => {
            const nodeStatus = completedSet.has(node)
              ? 'completed'
              : activeSet.has(node)
                ? 'active'
                : 'pending'
            return (
              <Badge key={node} status={nodeStatus}>
                {NODE_LABELS[node]}
              </Badge>
            )
          })}
        </Row>

        <Row gap="xl" align="center" justify="center">
          <Col align="center" gap="xs">
            <span className={styles.statLabel}>Facts</span>
            <span className={styles.statValue}>{progress.factCount}</span>
          </Col>
          <div className={styles.separator} />
          <Col align="center" gap="xs">
            <span className={styles.statLabel}>Sources</span>
            <span className={styles.statValue}>{progress.sourceCount}</span>
          </Col>
          {job.tokenUsage.totalTokens > 0 && (
            <>
              <div className={styles.separator} />
              <Col align="center" gap="xs">
                <span className={styles.statLabel}>Tokens</span>
                <span className={styles.statValue}>
                  {formatTokenCount(job.tokenUsage.totalTokens)}
                </span>
              </Col>
              <div className={styles.separator} />
              <Col align="center" gap="xs">
                <span className={styles.statLabel}>Cost</span>
                <span className={styles.statValue}>
                  {formatCost(job.tokenUsage.estimatedCost)}
                </span>
              </Col>
            </>
          )}
        </Row>

        {job.tokenUsage.totalTokens > 0 && (
          <div className={styles.modelBreakdown}>
            {Object.entries(job.tokenUsage.byModel).map(([model, usage]) => (
              <div key={model} className={styles.modelRow}>
                <span className={styles.modelName}>
                  {MODEL_SHORT_NAMES[model] ?? model}
                </span>
                <span className={styles.modelTokens}>
                  {formatTokenCount(usage.promptTokens)} in / {formatTokenCount(usage.completionTokens)} out
                </span>
              </div>
            ))}
          </div>
        )}
      </Col>
    </Card>
  )
}
