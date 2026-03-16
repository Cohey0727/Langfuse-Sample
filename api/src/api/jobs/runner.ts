import { buildResearchGraph } from '../../graph/index'
import { flushLangfuse, createTrace } from '../../observability/langfuse'
import { startUsageTracking, stopUsageTracking } from '../../llm/router'
import type { NodeName } from './types'
import {
  getJob,
  updateJobStatus,
  updateJobProgress,
  completeJob,
  failJob,
  updateJobTokenUsage,
} from './store'
import { saveSearchResults, saveExtractedFacts, getParentJobContext } from '../../db/repository'

const KNOWN_NODES: readonly NodeName[] = [
  'queryPlanner',
  'webSearcher',
  'newsSearcher',
  'socialSearcher',
  'financeSearcher',
  'informationExtractor',
  'gapAnalyzer',
  'reportWriter',
]

function isKnownNode(name: string): name is NodeName {
  return (KNOWN_NODES as readonly string[]).includes(name)
}

async function buildUserContext(userContext: string, parentJobId?: string): Promise<string> {
  if (!parentJobId) return userContext

  const parentContext = await getParentJobContext(parentJobId)
  if (!parentContext) return userContext

  const factsSummary = parentContext.facts
    .map((f) => `- [${f.category}] (${f.confidence.toFixed(2)}) ${f.claim}`)
    .join('\n')

  const parts = [
    '=== Previous Research Report ===',
    parentContext.report.slice(0, 8000),
    '',
    '=== Key Facts from Previous Research ===',
    factsSummary,
    '',
    '=== Follow-up Request ===',
    userContext,
  ]

  return parts.join('\n')
}

export async function executeResearchJob(
  jobId: string,
  input: {
    topic: string
    userContext: string
    maxIterations: number
    parentJobId?: string
  },
): Promise<void> {
  let currentIteration = 1
  const traceId = crypto.randomUUID()

  try {
    await updateJobStatus(jobId, 'running')

    const enrichedContext = await buildUserContext(input.userContext, input.parentJobId)
    createTrace({
      id: traceId,
      name: 'stock-research-web',
      metadata: { jobId, ...input },
    })

    startUsageTracking(traceId)

    const graph = buildResearchGraph()

    const nodeOrder: readonly NodeName[] = [
      'queryPlanner',
      'webSearcher',
      'newsSearcher',
      'socialSearcher',
      'financeSearcher',
      'informationExtractor',
      'gapAnalyzer',
      'reportWriter',
    ]

    const stream = await graph.stream(
      {
        topic: input.topic,
        userContext: enrichedContext,
        maxIterations: input.maxIterations,
        traceId,
      },
      { streamMode: 'updates' },
    )

    let finalReport = ''

    for await (const event of stream) {
      for (const [nodeName, nodeOutput] of Object.entries(event)) {
        if (!isKnownNode(nodeName)) continue

        const output = nodeOutput as Record<string, unknown>

        const completedNodes = await getCompletedNodes(jobId, nodeName)

        // Predict next active nodes based on graph topology
        const currentIdx = nodeOrder.indexOf(nodeName)
        const nextNodes = currentIdx < nodeOrder.length - 1 ? [nodeOrder[currentIdx + 1]] : []
        const predictedActive = nextNodes.filter((n) => !completedNodes.includes(n))

        await updateJobProgress(jobId, {
          completedNodes,
          activeNodes: predictedActive,
        })

        if (typeof output.iterationCount === 'number') {
          currentIteration = output.iterationCount
          await updateJobProgress(jobId, { iterationCount: output.iterationCount })
        }

        if (Array.isArray(output.searchResults)) {
          await saveSearchResults(jobId, output.searchResults, currentIteration)
          const current = await getJob(jobId)
          if (current) {
            await updateJobProgress(jobId, {
              sourceCount: current.progress.sourceCount + output.searchResults.length,
            })
          }
        }

        if (Array.isArray(output.extractedFacts)) {
          await saveExtractedFacts(jobId, output.extractedFacts, currentIteration)
          const current = await getJob(jobId)
          if (current) {
            await updateJobProgress(jobId, {
              factCount: current.progress.factCount + output.extractedFacts.length,
            })
          }
        }

        if (typeof output.finalReport === 'string' && output.finalReport.length > 0) {
          finalReport = output.finalReport
        }
      }
    }

    const tokenUsage = stopUsageTracking(traceId)
    await updateJobTokenUsage(jobId, tokenUsage)

    await flushLangfuse()
    await completeJob(jobId, finalReport)
  } catch (error) {
    const tokenUsage = stopUsageTracking(traceId)
    await updateJobTokenUsage(jobId, tokenUsage)
    const message = error instanceof Error ? error.message : 'Unknown error'
    await failJob(jobId, message)
  }
}

async function getCompletedNodes(
  jobId: string,
  justCompleted: NodeName,
): Promise<readonly NodeName[]> {
  const job = await getJob(jobId)
  if (!job) return [justCompleted]
  const existing = job.progress.completedNodes.filter((n) => n !== justCompleted)
  return [...existing, justCompleted]
}
