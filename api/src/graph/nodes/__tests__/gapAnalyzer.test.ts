import { describe, it, expect, vi } from 'vitest'
import { gapAnalyzer } from '../gapAnalyzer'
import type { ResearchStateType } from '../../state'

const mockCallModel = vi.fn()

vi.mock('../../../llm/router.js', () => ({
  callModel: (...args: unknown[]) => mockCallModel(...args),
}))

describe('gapAnalyzer', () => {
  const baseState: ResearchStateType = {
    topic: 'AAPL',
    userContext: '',
    researchPlan: { queries: [], focusAreas: [] },
    searchResults: [],
    extractedFacts: [
      { claim: 'Revenue grew 5%', source: 'fmp', confidence: 0.9, category: 'fundamentals' },
      { claim: 'iPhone sales strong', source: 'tavily', confidence: 0.8, category: 'news' },
    ],
    gaps: [],
    iterationCount: 1,
    maxIterations: 4,
    traceId: 'test',
    finalReport: '',
  }

  it('should return empty gaps when research is sufficient', async () => {
    mockCallModel.mockResolvedValueOnce(JSON.stringify({ sufficient: true, gaps: [] }))

    const result = await gapAnalyzer(baseState)
    expect(result.gaps).toEqual([])
  })

  it('should return gaps when research is insufficient', async () => {
    mockCallModel.mockResolvedValueOnce(
      JSON.stringify({
        sufficient: false,
        gaps: ['Missing competitive analysis', 'No risk factors'],
      }),
    )

    const result = await gapAnalyzer(baseState)
    expect(result.gaps).toHaveLength(2)
    expect(result.gaps![0]).toBe('Missing competitive analysis')
  })
})
