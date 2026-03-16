import type { SearchResult } from './types.js'
import { createRateLimiter } from './rateLimiter.js'

const rateLimiter = createRateLimiter(5, 60_000)

async function polygonFetch(path: string): Promise<unknown> {
  const apiKey = process.env.POLYGON_API_KEY
  if (!apiKey) throw new Error('POLYGON_API_KEY not set')

  await rateLimiter.acquire()

  const response = await fetch(`https://api.polygon.io${path}?apiKey=${apiKey}`)

  if (!response.ok) {
    throw new Error(`Polygon API error: ${response.status}`)
  }

  return response.json()
}

interface TickerDetails {
  readonly results: {
    readonly name: string
    readonly description: string
    readonly homepage_url: string
    readonly market_cap: number
    readonly sic_description: string
    readonly total_employees: number
  }
}

interface AggregatesResponse {
  readonly results: ReadonlyArray<{
    readonly o: number
    readonly h: number
    readonly l: number
    readonly c: number
    readonly v: number
    readonly t: number
  }>
}

interface TickerNewsResponse {
  readonly results: ReadonlyArray<{
    readonly title: string
    readonly article_url: string
    readonly description: string
    readonly published_utc: string
    readonly author: string
  }>
}

export async function getStockData(ticker: string): Promise<readonly SearchResult[]> {
  if (!process.env.POLYGON_API_KEY) return []

  const results: SearchResult[] = []

  try {
    const details = (await polygonFetch(
      `/v3/reference/tickers/${ticker.toUpperCase()}`,
    )) as TickerDetails

    if (details.results) {
      results.push({
        source: 'polygon',
        title: `${details.results.name} - Company Overview`,
        content: [
          details.results.description,
          `Market Cap: ${details.results.market_cap}`,
          `Sector: ${details.results.sic_description}`,
          `Employees: ${details.results.total_employees}`,
        ]
          .filter(Boolean)
          .join('\n'),
        url: details.results.homepage_url || '',
        metadata: { ticker, type: 'details' },
        timestamp: new Date().toISOString(),
      })
    }
  } catch (error) {
    console.error(`Polygon ticker details failed for ${ticker}:`, error)
  }

  try {
    const to = new Date()
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000)
    const fromStr = from.toISOString().split('T')[0]
    const toStr = to.toISOString().split('T')[0]

    const aggs = (await polygonFetch(
      `/v2/aggs/ticker/${ticker.toUpperCase()}/range/1/day/${fromStr}/${toStr}`,
    )) as AggregatesResponse

    if (aggs.results?.length) {
      const latest = aggs.results[aggs.results.length - 1]
      const first = aggs.results[0]
      const priceChange = (((latest.c - first.c) / first.c) * 100).toFixed(2)

      results.push({
        source: 'polygon',
        title: `${ticker.toUpperCase()} - 30 Day Price Action`,
        content: [
          `Current: $${latest.c}`,
          `30d High: $${Math.max(...aggs.results.map((r) => r.h))}`,
          `30d Low: $${Math.min(...aggs.results.map((r) => r.l))}`,
          `30d Change: ${priceChange}%`,
          `Latest Volume: ${latest.v}`,
        ].join('\n'),
        url: '',
        metadata: { ticker, type: 'aggregates', dataPoints: aggs.results.length },
        timestamp: new Date(latest.t).toISOString(),
      })
    }
  } catch (error) {
    console.error(`Polygon aggregates failed for ${ticker}:`, error)
  }

  try {
    const news = (await polygonFetch(
      `/v2/reference/news?ticker=${ticker.toUpperCase()}&limit=5`,
    )) as TickerNewsResponse

    if (news.results) {
      for (const article of news.results) {
        results.push({
          source: 'polygon',
          title: article.title,
          content: article.description || '',
          url: article.article_url,
          metadata: { ticker, type: 'news', author: article.author },
          timestamp: article.published_utc,
        })
      }
    }
  } catch (error) {
    console.error(`Polygon news failed for ${ticker}:`, error)
  }

  return results
}
