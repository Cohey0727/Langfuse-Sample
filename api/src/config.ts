import { z } from 'zod'

const envSchema = z.object({
  TAVILY_API_KEY: z.string().min(1, 'TAVILY_API_KEY is required'),
  THE_NEWS_API_KEY: z.string().min(1, 'THE_NEWS_API_KEY is required'),
  REDDIT_CLIENT_ID: z.string().min(1, 'REDDIT_CLIENT_ID is required'),
  REDDIT_CLIENT_SECRET: z.string().min(1, 'REDDIT_CLIENT_SECRET is required'),
  REDDIT_USER_AGENT: z.string().default('stock-research-ai/0.1.0'),
  BLUESKY_IDENTIFIER: z.string().default(''),
  BLUESKY_APP_PASSWORD: z.string().default(''),
  POLYGON_API_KEY: z.string().min(1, 'POLYGON_API_KEY is required'),
  FMP_API_KEY: z.string().min(1, 'FMP_API_KEY is required'),
  FIRECRAWL_API_KEY: z.string().default(''),
  GOOGLE_API_KEY: z.string().default(''),
  DEEPSEEK_API_KEY: z.string().min(1, 'DEEPSEEK_API_KEY is required'),
  ANTHROPIC_API_KEY: z.string().default(''),
  LANGFUSE_SECRET_KEY: z.string().default(''),
  LANGFUSE_PUBLIC_KEY: z.string().default(''),
  LANGFUSE_BASEURL: z.string().default('http://localhost:3000'),
})

export type Config = z.infer<typeof envSchema>

export function loadConfig(): Config {
  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    const missing = result.error.issues.map((i) => i.path.join('.')).join(', ')
    throw new Error(`Missing or invalid environment variables: ${missing}`)
  }

  return result.data
}
