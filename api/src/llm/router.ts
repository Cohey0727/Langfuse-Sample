import type { BaseChatModel } from '@langchain/core/language_models/chat_models'
import type { BaseMessage } from '@langchain/core/messages'
import { createClientForNode } from './clients.js'
import { createGeneration, endGeneration } from '../observability/langfuse'

export type NodeName = 'queryPlanner' | 'informationExtractor' | 'gapAnalyzer' | 'reportWriter'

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
  trace?: {
    generation: typeof createGeneration extends (...args: infer A) => infer R
      ? (...args: A) => R
      : never
  } | null,
): Promise<string> {
  const { client, modelName } = getClient(node)

  const generation = trace
    ? createGeneration(trace as Parameters<typeof createGeneration>[0], {
        name: node,
        model: modelName,
        input: messages.map((m) => ({ role: m._getType(), content: m.content })),
      })
    : null

  try {
    const response = await client.invoke(messages)
    const content =
      typeof response.content === 'string' ? response.content : JSON.stringify(response.content)

    const usage = response.usage_metadata
    endGeneration(generation, {
      output: content,
      usage: usage
        ? {
            promptTokens: usage.input_tokens,
            completionTokens: usage.output_tokens,
            totalTokens: usage.total_tokens,
          }
        : undefined,
    })

    return content
  } catch (error) {
    endGeneration(generation, { output: { error: String(error) } })
    throw error
  }
}

export function clearClientCache(): void {
  clientCache.clear()
}
