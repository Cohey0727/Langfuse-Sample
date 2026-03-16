import type { SearchResult } from './types'

const FMP_BASE = 'https://financialmodelingprep.com/stable'

async function fmpFetch(path: string, params: Record<string, string> = {}): Promise<unknown> {
  const apiKey = process.env.FMP_API_KEY
  if (!apiKey) throw new Error('FMP_API_KEY not set')

  const searchParams = new URLSearchParams({ ...params, apikey: apiKey })
  const response = await fetch(`${FMP_BASE}${path}?${searchParams}`)

  if (!response.ok) {
    throw new Error(`FMP API error: ${response.status}`)
  }

  return response.json()
}

interface CompanyProfile {
  readonly companyName: string
  readonly description: string
  readonly sector: string
  readonly industry: string
  readonly marketCap: number
  readonly price: number
  readonly beta: number
  readonly averageVolume: number
  readonly website: string
  readonly ceo: string
}

interface IncomeStatement {
  readonly date: string
  readonly revenue: number
  readonly netIncome: number
  readonly grossProfit: number
  readonly operatingIncome: number
  readonly eps: number
}

interface KeyMetric {
  readonly date: string
  readonly peRatio: number
  readonly pbRatio: number
  readonly debtToEquity: number
  readonly currentRatio: number
  readonly returnOnEquity: number
  readonly dividendYield: number
}

export async function getFinancials(ticker: string): Promise<readonly SearchResult[]> {
  if (!process.env.FMP_API_KEY) return []

  const results: SearchResult[] = []
  const upperTicker = ticker.toUpperCase()

  try {
    const profiles = (await fmpFetch('/profile', {
      symbol: upperTicker,
    })) as readonly CompanyProfile[]
    const profile = profiles[0]

    if (profile) {
      results.push({
        source: 'fmp',
        title: `${profile.companyName} - Financial Profile`,
        content: [
          profile.description,
          `Sector: ${profile.sector} | Industry: ${profile.industry}`,
          `Market Cap: $${(profile.marketCap / 1e9).toFixed(2)}B`,
          `Price: $${profile.price} | Beta: ${profile.beta}`,
          `Avg Volume: ${profile.averageVolume}`,
          `CEO: ${profile.ceo}`,
        ].join('\n'),
        url: profile.website || '',
        metadata: { ticker: upperTicker, type: 'profile' },
        timestamp: new Date().toISOString(),
      })
    }
  } catch (error) {
    console.error(`FMP profile failed for ${ticker}:`, error)
  }

  try {
    const statements = (await fmpFetch('/income-statement', {
      symbol: upperTicker,
      limit: '4',
    })) as readonly IncomeStatement[]

    if (statements.length > 0) {
      const content = statements
        .map(
          (s) =>
            `${s.date}: Revenue $${(s.revenue / 1e9).toFixed(2)}B, Net Income $${(s.netIncome / 1e9).toFixed(2)}B, EPS $${s.eps}`,
        )
        .join('\n')

      results.push({
        source: 'fmp',
        title: `${upperTicker} - Income Statement (Last 4 Quarters)`,
        content,
        url: '',
        metadata: { ticker: upperTicker, type: 'income_statement' },
        timestamp: statements[0].date,
      })
    }
  } catch (error) {
    console.error(`FMP income statement failed for ${ticker}:`, error)
  }

  try {
    const metrics = (await fmpFetch('/key-metrics', {
      symbol: upperTicker,
      limit: '1',
    })) as readonly KeyMetric[]

    if (metrics.length > 0) {
      const m = metrics[0]
      results.push({
        source: 'fmp',
        title: `${upperTicker} - Key Financial Metrics`,
        content: [
          `P/E Ratio: ${m.peRatio}`,
          `P/B Ratio: ${m.pbRatio}`,
          `Debt-to-Equity: ${m.debtToEquity}`,
          `Current Ratio: ${m.currentRatio}`,
          `ROE: ${((m.returnOnEquity || 0) * 100).toFixed(2)}%`,
          `Dividend Yield: ${((m.dividendYield || 0) * 100).toFixed(2)}%`,
        ].join('\n'),
        url: '',
        metadata: { ticker: upperTicker, type: 'key_metrics' },
        timestamp: m.date,
      })
    }
  } catch (error) {
    console.error(`FMP key metrics failed for ${ticker}:`, error)
  }

  return results
}
