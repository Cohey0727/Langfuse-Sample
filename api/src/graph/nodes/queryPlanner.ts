import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { z } from 'zod'
import type { ResearchStateType } from '../state'
import { callModel } from '../../llm/router'

const researchPlanSchema = z.object({
  queries: z.array(z.string()).min(1).max(20),
  ticker: z.string().nullish(),
  focusAreas: z.array(z.string()).min(1),
})

export async function queryPlanner(state: ResearchStateType): Promise<Partial<ResearchStateType>> {
  const isFirstIteration = state.iterationCount === 0

  const systemPrompt = `You are a research query planner for stock/company analysis.
Your job is to generate optimal search queries for gathering information about a topic.

IMPORTANT: Respond ONLY with valid JSON matching this schema:
{
  "queries": ["query1", "query2", ...],
  "ticker": "AAPL" (optional, the stock ticker if applicable),
  "focusAreas": ["area1", "area2", ...]
}

Generate diverse queries covering:
- Company fundamentals and financials
- Recent news and developments
- Market sentiment and analyst opinions
- Industry trends and competition
- Risk factors

Keep queries concise and specific. Generate 3-8 queries.`

  const userPrompt = isFirstIteration
    ? `Research topic: ${state.topic}
${state.userContext ? `Additional context: ${state.userContext}` : ''}

Generate a comprehensive research plan with search queries.`
    : `Research topic: ${state.topic}
${state.userContext ? `Additional context: ${state.userContext}` : ''}

Previous iteration found these gaps in our research:
${state.gaps.map((g) => `- ${g}`).join('\n')}

We already have ${state.extractedFacts.length} facts collected.
Generate NEW queries that specifically address the identified gaps.
Do NOT repeat previous search queries.`

  const response = await callModel(
    'queryPlanner',
    [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)],
    state.traceId,
  )

  const jsonMatch = response.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('QueryPlanner: Failed to extract JSON from response')
  }

  const parsed = researchPlanSchema.parse(JSON.parse(jsonMatch[0]))

  return {
    researchPlan: {
      queries: parsed.queries,
      ticker: parsed.ticker ?? undefined,
      focusAreas: parsed.focusAreas,
    },
    iterationCount: state.iterationCount + 1,
  }
}
