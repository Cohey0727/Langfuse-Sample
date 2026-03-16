import type { SearchResult } from './types.js'

interface FirecrawlResponse {
  readonly success: boolean
  readonly data: {
    readonly markdown: string
    readonly metadata: {
      readonly title: string
      readonly sourceURL: string
      readonly description?: string
    }
  }
}

export async function extractContent(urls: readonly string[]): Promise<readonly SearchResult[]> {
  const apiKey = process.env.FIRECRAWL_API_KEY
  if (!apiKey) {
    console.error('FIRECRAWL_API_KEY not set, skipping content extraction')
    return []
  }

  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            url,
            formats: ['markdown'],
          }),
        })

        if (!response.ok) {
          throw new Error(`Firecrawl API error: ${response.status}`)
        }

        const data = (await response.json()) as FirecrawlResponse

        if (!data.success) return null

        const result: SearchResult = {
          source: 'firecrawl',
          title: data.data.metadata.title || url,
          content: data.data.markdown.slice(0, 5000),
          url: data.data.metadata.sourceURL || url,
          metadata: { originalUrl: url },
          timestamp: new Date().toISOString(),
        }
        return result
      } catch (error) {
        console.error(`Firecrawl extraction failed for ${url}:`, error)
        return null
      }
    }),
  )

  return results.filter((r): r is NonNullable<typeof r> => r !== null)
}
