import type { SearchResult } from './types.js'

interface TheNewsApiArticle {
  readonly title: string
  readonly description: string
  readonly url: string
  readonly published_at: string
  readonly source: string
  readonly snippet: string
}

interface TheNewsApiResponse {
  readonly data: readonly TheNewsApiArticle[]
}

export async function searchNews(queries: readonly string[]): Promise<readonly SearchResult[]> {
  const apiKey = process.env.THE_NEWS_API_KEY
  if (!apiKey) return []

  const results = await Promise.all(
    queries.map(async (query) => {
      try {
        const params = new URLSearchParams({
          api_token: apiKey,
          search: query,
          language: 'en',
          limit: '5',
        })

        const response = await fetch(`https://api.thenewsapi.com/v1/news/all?${params}`)

        if (!response.ok) {
          throw new Error(`TheNewsAPI error: ${response.status}`)
        }

        const data = (await response.json()) as TheNewsApiResponse

        return (data.data || []).map(
          (article): SearchResult => ({
            source: 'theNewsApi',
            title: article.title,
            content: article.description || article.snippet,
            url: article.url,
            metadata: { query, newsSource: article.source },
            timestamp: article.published_at,
          }),
        )
      } catch (error) {
        console.error(`TheNewsAPI search failed for "${query}":`, error)
        return []
      }
    }),
  )

  return results.flat()
}
