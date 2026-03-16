import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { z } from 'zod'
import type { ResearchStateType } from '../state'
import { callModel } from '../../llm/router'

const extractedFactsSchema = z.object({
  facts: z.array(
    z.object({
      claim: z.string(),
      source: z.string(),
      confidence: z.number().min(0).max(1),
      category: z.string(),
    }),
  ),
})

export async function informationExtractor(
  state: ResearchStateType,
): Promise<Partial<ResearchStateType>> {
  const recentResults = state.searchResults.slice(-50)

  if (recentResults.length === 0) {
    return { extractedFacts: [] }
  }

  const systemPrompt = `You are an information extraction specialist for stock/company research.
Analyze the provided search results and extract key facts.

IMPORTANT: Respond ONLY with valid JSON matching this schema:
{
  "facts": [
    {
      "claim": "The specific factual claim",
      "source": "Source name or URL",
      "confidence": 0.0-1.0,
      "category": "fundamentals|news|sentiment|competition|risk|financial|technical"
    }
  ]
}

Rules:
- Deduplicate similar facts
- Assess confidence based on source reliability and corroboration
- Categorize each fact appropriately
- Extract 10-30 key facts
- Focus on actionable, investment-relevant information`

  const searchData = recentResults
    .map((r) => `[${r.source}] ${r.title}\n${r.content}\nURL: ${r.url}`)
    .join('\n---\n')

  const userPrompt = `Topic: ${state.topic}

Search Results:
${searchData}

Extract key facts from these search results.`

  const response = await callModel(
    'informationExtractor',
    [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)],
    state.traceId,
  )

  const jsonMatch = response.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('InformationExtractor: Failed to extract JSON from response')
  }

  const parsed = extractedFactsSchema.parse(JSON.parse(jsonMatch[0]))

  return {
    extractedFacts: parsed.facts.map((f) => ({
      claim: f.claim,
      source: f.source,
      confidence: f.confidence,
      category: f.category,
    })),
  }
}
