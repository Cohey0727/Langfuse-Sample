import { describe, it, expect, vi } from 'vitest'
import { buildResearchGraph } from '../index'

vi.mock('../../llm/router.js', () => ({
  callModel: vi.fn().mockImplementation((node: string) => {
    switch (node) {
      case 'queryPlanner':
        return Promise.resolve(
          JSON.stringify({
            queries: ['AAPL stock price', 'Apple earnings'],
            ticker: 'AAPL',
            focusAreas: ['financials'],
          }),
        )
      case 'informationExtractor':
        return Promise.resolve(
          JSON.stringify({
            facts: [
              {
                claim: 'Apple revenue was $100B',
                source: 'test',
                confidence: 0.9,
                category: 'fundamentals',
              },
            ],
          }),
        )
      case 'gapAnalyzer':
        return Promise.resolve(JSON.stringify({ sufficient: true, gaps: [] }))
      case 'reportWriter':
        return Promise.resolve('# AAPL Research Report\n\nTest report content.')
      default:
        return Promise.resolve('{}')
    }
  }),
}))

vi.mock('../../tools/tavily.js', () => ({
  searchWeb: vi.fn().mockResolvedValue([
    {
      source: 'tavily',
      title: 'Test',
      content: 'Content',
      url: 'https://test.com',
      metadata: {},
      timestamp: '2024-01-01',
    },
  ]),
}))

vi.mock('../../tools/theNewsApi.js', () => ({
  searchNews: vi.fn().mockResolvedValue([]),
}))

vi.mock('../../tools/reddit.js', () => ({
  searchReddit: vi.fn().mockResolvedValue([]),
}))

vi.mock('../../tools/bluesky.js', () => ({
  searchBluesky: vi.fn().mockResolvedValue([]),
}))

vi.mock('../../tools/polygon.js', () => ({
  getStockData: vi.fn().mockResolvedValue([]),
}))

vi.mock('../../tools/fmp.js', () => ({
  getFinancials: vi.fn().mockResolvedValue([]),
}))

describe('buildResearchGraph integration', () => {
  it('should build and compile the graph', () => {
    const graph = buildResearchGraph()
    expect(graph).toBeDefined()
    expect(typeof graph.invoke).toBe('function')
  })

  it('should run a full research cycle with mocked tools', async () => {
    const graph = buildResearchGraph()

    const result = await graph.invoke({
      topic: 'Apple Inc (AAPL)',
      userContext: 'Investment analysis',
      maxIterations: 2,
      traceId: 'test-integration',
    })

    expect(result.finalReport).toContain('AAPL Research Report')
    expect(result.iterationCount).toBeGreaterThan(0)
    expect(result.extractedFacts.length).toBeGreaterThan(0)
  })
})
