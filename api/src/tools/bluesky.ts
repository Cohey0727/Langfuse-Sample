import type { SearchResult } from './types'

interface BlueskyPostView {
  readonly uri: string
  readonly cid: string
  readonly author: {
    readonly handle: string
    readonly displayName?: string
  }
  readonly record: {
    readonly text: string
    readonly createdAt: string
  }
  readonly likeCount?: number
  readonly repostCount?: number
}

interface BlueskySearchResponse {
  readonly posts?: readonly BlueskyPostView[]
}

async function createSession(): Promise<{
  accessJwt: string
  did: string
}> {
  const identifier = process.env.BLUESKY_IDENTIFIER
  const password = process.env.BLUESKY_APP_PASSWORD

  if (!identifier || !password) {
    throw new Error('BLUESKY_IDENTIFIER and BLUESKY_APP_PASSWORD are required')
  }

  const response = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  })

  if (!response.ok) {
    throw new Error(`Bluesky auth failed: ${response.status}`)
  }

  return response.json() as Promise<{ accessJwt: string; did: string }>
}

export async function searchBluesky(queries: readonly string[]): Promise<readonly SearchResult[]> {
  try {
    const session = await createSession()

    const results = await Promise.all(
      queries.map(async (query) => {
        try {
          const params = new URLSearchParams({
            q: query,
            limit: '10',
          })

          const response = await fetch(
            `https://bsky.social/xrpc/app.bsky.feed.searchPosts?${params}`,
            {
              headers: {
                Authorization: `Bearer ${session.accessJwt}`,
              },
            },
          )

          if (!response.ok) {
            throw new Error(`Bluesky search failed: ${response.status}`)
          }

          const data = (await response.json()) as BlueskySearchResponse

          return (data.posts || [])
            .filter((post) => post.author && post.record)
            .map(
              (post): SearchResult => ({
                source: 'bluesky',
                title: `@${post.author.handle}`,
                content: post.record.text,
                url: `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split('/').pop()}`,
                metadata: {
                  query,
                  author: post.author.handle,
                  displayName: post.author.displayName,
                  likes: post.likeCount,
                  reposts: post.repostCount,
                },
                timestamp: post.record.createdAt,
              }),
            )
        } catch (error) {
          console.error(`Bluesky search failed for "${query}":`, error)
          return []
        }
      }),
    )

    return results.flat()
  } catch (error) {
    console.error('Bluesky authentication failed:', error)
    return []
  }
}
