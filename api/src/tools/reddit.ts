import type { SearchResult } from './types.js'

const SUBREDDITS = ['wallstreetbets', 'stocks', 'investing', 'StockMarket'] as const

interface RedditPost {
  readonly data: {
    readonly title: string
    readonly selftext: string
    readonly url: string
    readonly permalink: string
    readonly created_utc: number
    readonly subreddit: string
    readonly score: number
    readonly num_comments: number
  }
}

interface RedditListingResponse {
  readonly data: {
    readonly children: readonly RedditPost[]
  }
}

async function getAccessToken(): Promise<string> {
  const clientId = process.env.REDDIT_CLIENT_ID
  const clientSecret = process.env.REDDIT_CLIENT_SECRET
  const userAgent = process.env.REDDIT_USER_AGENT || 'stock-research-ai/0.1.0'

  if (!clientId || !clientSecret) {
    throw new Error('REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET are required')
  }

  const response = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      'User-Agent': userAgent,
    },
    body: 'grant_type=client_credentials',
  })

  if (!response.ok) {
    throw new Error(`Reddit auth failed: ${response.status}`)
  }

  const data = (await response.json()) as { access_token: string }
  return data.access_token
}

export async function searchReddit(queries: readonly string[]): Promise<readonly SearchResult[]> {
  const clientId = process.env.REDDIT_CLIENT_ID
  const clientSecret = process.env.REDDIT_CLIENT_SECRET
  if (!clientId || !clientSecret) return []

  try {
    const token = await getAccessToken()
    const userAgent = process.env.REDDIT_USER_AGENT || 'stock-research-ai/0.1.0'

    const results = await Promise.all(
      queries.map(async (query) => {
        try {
          const subredditStr = SUBREDDITS.join('+')
          const params = new URLSearchParams({
            q: query,
            sort: 'relevance',
            t: 'month',
            limit: '5',
          })

          const response = await fetch(
            `https://oauth.reddit.com/r/${subredditStr}/search?${params}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'User-Agent': userAgent,
              },
            },
          )

          if (!response.ok) {
            throw new Error(`Reddit search failed: ${response.status}`)
          }

          const data = (await response.json()) as RedditListingResponse

          return data.data.children.map(
            (post): SearchResult => ({
              source: 'reddit',
              title: post.data.title,
              content: post.data.selftext.slice(0, 2000),
              url: `https://reddit.com${post.data.permalink}`,
              metadata: {
                query,
                subreddit: post.data.subreddit,
                score: post.data.score,
                numComments: post.data.num_comments,
              },
              timestamp: new Date(post.data.created_utc * 1000).toISOString(),
            }),
          )
        } catch (error) {
          console.error(`Reddit search failed for "${query}":`, error)
          return []
        }
      }),
    )

    return results.flat()
  } catch (error) {
    console.error('Reddit authentication failed:', error)
    return []
  }
}
