import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { createClientForNode } from '../../llm/clients'

export type IntentType = 'direct' | 'follow_up' | 'new_research'

export async function classifyIntent(newQuery: string, currentTopic: string): Promise<IntentType> {
  const { client } = createClientForNode('gapAnalyzer')

  const systemPrompt = `You classify user queries into one of three categories. Respond with ONLY one word.

Categories:
- "direct" — The query can be answered using ONLY the existing report (translation, summarization, reformatting, simple questions about already-collected data). NO new web search needed.
- "follow_up" — The query requires NEW information gathering about the same topic (deeper analysis, latest news, different angles). Web search IS needed.
- "new_research" — The query is about a completely different company, stock, or topic.

Examples:
- "日本語に翻訳して" → direct
- "要約して" → direct
- "箇条書きにまとめて" → direct
- "P/E ratioについてもっと詳しく" → direct
- "競合をもっと調べて" → follow_up
- "最新のニュースを追加して" → follow_up
- "Tesla株について調べて" → new_research`

  const userPrompt = `Current research topic: "${currentTopic}"
New query: "${newQuery}"

Classification:`

  try {
    const response = await client.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ])

    const content =
      typeof response.content === 'string' ? response.content.trim().toLowerCase() : ''

    if (content.includes('new_research')) return 'new_research'
    if (content.includes('direct')) return 'direct'
    return 'follow_up'
  } catch {
    return 'follow_up'
  }
}
