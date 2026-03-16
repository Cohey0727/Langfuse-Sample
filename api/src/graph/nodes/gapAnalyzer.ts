import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { z } from 'zod'
import type { ResearchStateType } from '../state'
import { callModel } from '../../llm/router'

const gapAnalysisSchema = z.object({
  sufficient: z.boolean(),
  gaps: z.array(z.string()),
})

export async function gapAnalyzer(state: ResearchStateType): Promise<Partial<ResearchStateType>> {
  const systemPrompt = `You are a research gap analyzer for stock/company analysis.
Evaluate whether the collected facts provide sufficient coverage for a comprehensive report.

IMPORTANT: Respond ONLY with valid JSON matching this schema:
{
  "sufficient": true/false,
  "gaps": ["gap description 1", "gap description 2", ...]
}

A comprehensive stock research report should cover:
1. Company overview and business model
2. Financial performance (revenue, earnings, margins)
3. Valuation metrics (P/E, P/B, etc.)
4. Recent news and catalysts
5. Competitive landscape
6. Risk factors
7. Market sentiment

If any major area is missing, list it as a gap. If coverage is adequate, set sufficient to true with empty gaps.`

  const factsSummary = state.extractedFacts
    .map((f) => `[${f.category}] (${f.confidence.toFixed(2)}) ${f.claim}`)
    .join('\n')

  const userPrompt = `Topic: ${state.topic}
Iteration: ${state.iterationCount}/${state.maxIterations}

Collected Facts (${state.extractedFacts.length} total):
${factsSummary}

Evaluate the completeness of this research.`

  const response = await callModel(
    'gapAnalyzer',
    [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)],
    state.traceId,
  )

  const jsonMatch = response.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('GapAnalyzer: Failed to extract JSON from response')
  }

  const parsed = gapAnalysisSchema.parse(JSON.parse(jsonMatch[0]))

  return {
    gaps: parsed.sufficient ? [] : parsed.gaps,
  }
}
