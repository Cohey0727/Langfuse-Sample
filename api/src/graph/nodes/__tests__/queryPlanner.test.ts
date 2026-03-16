import { describe, it, expect, vi } from 'vitest'
import { queryPlanner } from '../queryPlanner'
import type { ResearchStateType } from '../../state'

vi.mock('../../../llm/router.js', () => ({
  callModel: vi.fn().mockResolvedValue(
    JSON.stringify({
      queries: ['AAPL earnings Q4', 'Apple revenue forecast'],
      ticker: 'AAPL',
      focusAreas: ['financials', 'growth'],
    }),
  ),
}))

describe('queryPlanner', () => {
  const baseState: ResearchStateType = {
    topic: 'Apple Inc stock analysis',
    userContext: '',
    researchPlan: { queries: [], focusAreas: [] },
    searchResults: [],
    extractedFacts: [],
    gaps: [],
    iterationCount: 0,
    maxIterations: 4,
    traceId: 'test-trace',
    finalReport: '',
  }

  it('should generate a research plan on first iteration', async () => {
    const result = await queryPlanner(baseState)

    expect(result.researchPlan).toBeDefined()
    expect(result.researchPlan!.queries.length).toBeGreaterThan(0)
    expect(result.researchPlan!.ticker).toBe('AAPL')
    expect(result.iterationCount).toBe(1)
  })

  it('should increment iteration count', async () => {
    const state = { ...baseState, iterationCount: 2 }
    const result = await queryPlanner(state)

    expect(result.iterationCount).toBe(3)
  })
})
