import type { SearchResult } from './types.js'

export async function searchWeb(queries: readonly string[]): Promise<readonly SearchResult[]> {
  const apiKey = process.env.TAVILY_API_KEY
  if (!apiKey) return []

  const results = await Promise.all(
    queries.map(async (query) => {
      try {
        const response = await fetch('https://api.tavily.com/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            api_key: apiKey,
            query,
            max_results: 5,
            include_answer: false,
          }),
        })

        if (!response.ok) {
          throw new Error(`Tavily API error: ${response.status}`)
        }

        const data = (await response.json()) as {
          results: Array<{
            title: string
            content: string
            url: string
            published_date?: string
          }>
        }

        return data.results.map(
          (r): SearchResult => ({
            source: 'tavily',
            title: r.title,
            content: r.content,
            url: r.url,
            metadata: { query },
            timestamp: r.published_date || new Date().toISOString(),
          }),
        )
      } catch (error) {
        console.error(`Tavily search failed for "${query}":`, error)
        return []
      }
    }),
  )

  return results.flat()
}
