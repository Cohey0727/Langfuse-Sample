import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import type { ResearchStateType } from '../state'
import { callModel } from '../../llm/router'

export async function reportWriter(state: ResearchStateType): Promise<Partial<ResearchStateType>> {
  const systemPrompt = `You are an expert financial analyst and report writer.
Write a comprehensive, well-structured stock research report in Markdown format.

Report Structure:
# {Company/Topic} Research Report

## Executive Summary
Brief overview of key findings and investment thesis.

## Company Overview
Business model, industry position, key products/services.

## Financial Analysis
Revenue, earnings, margins, valuation metrics, balance sheet health.

## Recent Developments
Latest news, catalysts, management changes, product launches.

## Competitive Landscape
Key competitors, market share, competitive advantages/moats.

## Market Sentiment
Analyst ratings, social media sentiment, retail investor sentiment.

## Risk Factors
Key risks and potential headwinds.

## Conclusion
Summary of findings and outlook.

---

Guidelines:
- Use specific numbers and data from the provided facts
- Cite sources where appropriate
- Be objective and balanced
- Highlight both bullish and bearish factors
- Use tables for financial data where appropriate
- Write in professional, clear language`

  const factsByCategory = new Map<string, typeof state.extractedFacts>()
  for (const fact of state.extractedFacts) {
    const existing = factsByCategory.get(fact.category) || []
    factsByCategory.set(fact.category, [...existing, fact])
  }

  const organizedFacts = [...factsByCategory.entries()]
    .map(
      ([category, facts]) =>
        `### ${category.toUpperCase()}\n${facts.map((f) => `- (${f.confidence.toFixed(2)}) ${f.claim} [${f.source}]`).join('\n')}`,
    )
    .join('\n\n')

  const userPrompt = `Write a comprehensive research report for: ${state.topic}
${state.userContext ? `\nAdditional context: ${state.userContext}` : ''}

Research was conducted over ${state.iterationCount} iteration(s), gathering ${state.extractedFacts.length} facts from ${state.searchResults.length} sources.

Organized Facts:
${organizedFacts}`

  const report = await callModel(
    'reportWriter',
    [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)],
    state.traceId,
  )

  return { finalReport: report }
}
