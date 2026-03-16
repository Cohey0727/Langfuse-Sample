import { describe, it, expect, vi, beforeEach } from 'vitest'
import { searchNews } from '../theNewsApi'

describe('searchNews', () => {
  beforeEach(() => {
    vi.stubEnv('THE_NEWS_API_KEY', 'test-key')
  })

  it('should return empty array if THE_NEWS_API_KEY is not set', async () => {
    vi.stubEnv('THE_NEWS_API_KEY', '')
    const results = await searchNews(['test'])
    expect(results).toHaveLength(0)
  })

  it('should call TheNewsAPI and map results', async () => {
    const mockResponse = {
      data: [
        {
          title: 'News Article',
          description: 'Description',
          url: 'https://news.com/article',
          published_at: '2024-01-15T10:00:00Z',
          source: 'Reuters',
          snippet: 'Snippet text',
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

    const results = await searchNews(['AAPL earnings'])

    expect(results).toHaveLength(1)
    expect(results[0].source).toBe('theNewsApi')
    expect(results[0].title).toBe('News Article')
    expect(results[0].metadata).toEqual({
      query: 'AAPL earnings',
      newsSource: 'Reuters',
    })
  })

  it('should handle empty response data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ data: [] }),
      }),
    )

    const results = await searchNews(['test'])
    expect(results).toHaveLength(0)
  })
})
