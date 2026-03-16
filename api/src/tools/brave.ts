import type { SearchResult } from './types.js'

interface BraveWebResult {
  readonly title: string
  readonly description: string
  readonly url: string
  readonly page_age?: string
}

interface BraveSearchResponse {
  readonly web?: {
    readonly results: readonly BraveWebResult[]
  }
}

export async function searchBrave(queries: readonly string[]): Promise<readonly SearchResult[]> {
  const apiKey = process.env.BRAVE_API_KEY
  if (!apiKey) return []

  const results = await Promise.all(
    queries.map(async (query) => {
      try {
        const params = new URLSearchParams({
          q: query,
          count: '5',
        })

        const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params}`, {
          headers: {
            Accept: 'application/json',
            'Accept-Encoding': 'gzip',
            'X-Subscription-Token': apiKey,
          },
        })

        if (!response.ok) {
          throw new Error(`Brave Search API error: ${response.status}`)
        }

        const data = (await response.json()) as BraveSearchResponse

        return (data.web?.results || []).map(
          (r): SearchResult => ({
            source: 'brave',
            title: r.title,
            content: r.description,
            url: r.url,
            metadata: { query },
            timestamp: r.page_age || new Date().toISOString(),
          }),
        )
      } catch (error) {
        console.error(`Brave search failed for "${query}":`, error)
        return []
      }
    }),
  )

  return results.flat()
}
