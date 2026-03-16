import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchBrave } from '../brave'

describe('searchBrave', () => {
  beforeEach(() => {
    vi.stubEnv('BRAVE_API_KEY', 'test-key')
  })

  it('should return empty array if BRAVE_API_KEY is not set', async () => {
    vi.stubEnv('BRAVE_API_KEY', '')
    const results = await searchBrave(['test'])
    expect(results).toHaveLength(0)
  })

  it('should call Brave Search API and map results', async () => {
    const mockResponse = {
      web: {
        results: [
          {
            title: 'Brave Result',
            description: 'Some description',
            url: 'https://example.com/brave',
            page_age: '2024-02-01',
          },
        ],
      },
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      }),
    )

    const results = await searchBrave(['AAPL stock'])

    expect(results).toHaveLength(1)
    expect(results[0]).toEqual({
      source: 'brave',
      title: 'Brave Result',
      content: 'Some description',
      url: 'https://example.com/brave',
      metadata: { query: 'AAPL stock' },
      timestamp: '2024-02-01',
    })
  })

  it('should handle API errors gracefully', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
      }),
    )

    const results = await searchBrave(['test'])
    expect(results).toHaveLength(0)
  })
})
