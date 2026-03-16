import type { BaseChatModel } from '@langchain/core/language_models/chat_models'
import type { BaseMessage } from '@langchain/core/messages'
import { createClientForNode } from './clients'
import { getLangfuse } from '../observability/langfuse'
import type { ModelUsage, TokenUsage } from '../api/jobs/types'

export type NodeName = 'queryPlanner' | 'informationExtractor' | 'gapAnalyzer' | 'reportWriter'

const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'gemini-2.5-flash-lite': { input: 0.075, output: 0.3 },
  'deepseek-chat': { input: 0.27, output: 1.1 },
  'claude-sonnet-4-6-20250514': { input: 3, output: 15 },
}

function calculateCost(byModel: Readonly<Record<string, ModelUsage>>): number {
  let cost = 0
  for (const [model, usage] of Object.entries(byModel)) {
    const pricing = MODEL_PRICING[model] ?? { input: 1, output: 3 }
    cost += (usage.promptTokens / 1_000_000) * pricing.input
    cost += (usage.completionTokens / 1_000_000) * pricing.output
  }
  return Math.round(cost * 10000) / 10000
}

function accumulateUsage(
  current: TokenUsage,
  modelName: string,
  usage: { promptTokens: number; completionTokens: number; totalTokens: number },
): TokenUsage {
  const existingModel = current.byModel[modelName] ?? {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
  }
  const updatedModel: ModelUsage = {
    promptTokens: existingModel.promptTokens + usage.promptTokens,
    completionTokens: existingModel.completionTokens + usage.completionTokens,
    totalTokens: existingModel.totalTokens + usage.totalTokens,
  }
  const byModel = { ...current.byModel, [modelName]: updatedModel }
  const promptTokens = current.promptTokens + usage.promptTokens
  const completionTokens = current.completionTokens + usage.completionTokens
  const totalTokens = current.totalTokens + usage.totalTokens
  const estimatedCost = calculateCost(byModel)
  return { promptTokens, completionTokens, totalTokens, estimatedCost, byModel }
}

const jobUsageAccumulators = new Map<string, TokenUsage>()

export function startUsageTracking(traceId: string): void {
  jobUsageAccumulators.set(traceId, {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
    byModel: {},
  })
}

export function getAccumulatedUsage(traceId: string): TokenUsage | undefined {
  return jobUsageAccumulators.get(traceId)
}

export function stopUsageTracking(traceId: string): TokenUsage {
  const usage = jobUsageAccumulators.get(traceId) ?? {
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
    byModel: {},
  }
  jobUsageAccumulators.delete(traceId)
  return usage
}

const clientCache = new Map<NodeName, { client: BaseChatModel; modelName: string }>()

function getClient(node: NodeName): { client: BaseChatModel; modelName: string } {
  const cached = clientCache.get(node)
  if (cached) return cached

  const entry = createClientForNode(node)
  clientCache.set(node, entry)
  return entry
}

export async function callModel(
  node: NodeName,
  messages: BaseMessage[],
  traceId?: string,
): Promise<string> {
  const { client, modelName } = getClient(node)
  const langfuse = getLangfuse()

  const trace = langfuse && traceId ? langfuse.trace({ id: traceId, name: 'stock-research' }) : null

  const generation = trace
    ? trace.generation({
        name: node,
        model: modelName,
        input: messages.map((m) => ({ role: m._getType(), content: m.content })),
      })
    : null

  const response = await client.invoke(messages)
  const content =
    typeof response.content === 'string' ? response.content : JSON.stringify(response.content)

  const usage = response.usage_metadata
  const usageData = {
    promptTokens: usage?.input_tokens ?? 0,
    completionTokens: usage?.output_tokens ?? 0,
    totalTokens: usage?.total_tokens ?? 0,
  }

  if (generation) {
    generation.end({
      output: content,
      usage: {
        promptTokens: usageData.promptTokens,
        completionTokens: usageData.completionTokens,
        totalTokens: usageData.totalTokens,
      },
    })
  }

  if (traceId) {
    const acc = jobUsageAccumulators.get(traceId)
    if (acc) {
      jobUsageAccumulators.set(traceId, accumulateUsage(acc, modelName, usageData))
    }
  }

  return content
}

export function clearClientCache(): void {
  clientCache.clear()
}
