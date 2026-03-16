import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchWeb } from '../tavily'

describe('searchWeb', () => {
  beforeEach(() => {
    vi.stubEnv('TAVILY_API_KEY', 'test-key')
  })

  it('should return empty array if TAVILY_API_KEY is not set', async () => {
    vi.stubEnv('TAVILY_API_KEY', '')
    const results = await searchWeb(['test'])
    expect(results).toHaveLength(0)
  })

  it('should call Tavily API and map results', async () => {
    const mockResponse = {
      results: [
        {
          title: 'Test Article',
          content: 'Test content',
          url: 'https://example.com',
          published_date: '2024-01-01',
        },
      ],
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      }),
    )

    const results = await searchWeb(['AAPL stock'])

    expect(results).toHaveLength(1)
    expect(results[0]).toEqual({
      source: 'tavily',
      title: 'Test Article',
      content: 'Test content',
      url: 'https://example.com',
      metadata: { query: 'AAPL stock' },
      timestamp: '2024-01-01',
    })
  })

  it('should handle API errors gracefully', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    )

    const results = await searchWeb(['test'])
    expect(results).toHaveLength(0)
  })

  it('should handle multiple queries in parallel', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            results: [{ title: 'R', content: 'C', url: 'U' }],
          }),
      }),
    )

    const results = await searchWeb(['q1', 'q2'])
    expect(results).toHaveLength(2)
  })
})
