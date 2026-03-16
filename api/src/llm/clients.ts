import { ChatGoogleGenerativeAI } from '@langchain/google-genai'
import { ChatOpenAI } from '@langchain/openai'
import { ChatAnthropic } from '@langchain/anthropic'
import type { BaseChatModel } from '@langchain/core/language_models/chat_models'

export function createGeminiFlashLite(): ChatGoogleGenerativeAI | null {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) return null

  return new ChatGoogleGenerativeAI({
    model: 'gemini-2.5-flash-lite',
    apiKey,
    temperature: 0.3,
  })
}

export function createDeepSeekV3(): ChatOpenAI {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY is required')

  return new ChatOpenAI({
    model: 'deepseek-chat',
    apiKey,
    configuration: {
      baseURL: 'https://api.deepseek.com',
    },
    temperature: 0.2,
  })
}

export function createClaudeSonnet(): ChatAnthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) return null

  return new ChatAnthropic({
    model: 'claude-sonnet-4-6-20250514',
    anthropicApiKey: apiKey,
    temperature: 0.4,
  })
}

export function createClientForNode(node: string): { client: BaseChatModel; modelName: string } {
  switch (node) {
    case 'queryPlanner':
    case 'gapAnalyzer': {
      const gemini = createGeminiFlashLite()
      if (gemini) return { client: gemini, modelName: 'gemini-2.5-flash-lite' }
      return { client: createDeepSeekV3(), modelName: 'deepseek-chat' }
    }
    case 'reportWriter': {
      const claude = createClaudeSonnet()
      if (claude) return { client: claude, modelName: 'claude-sonnet-4-6-20250514' }
      return { client: createDeepSeekV3(), modelName: 'deepseek-chat' }
    }
    case 'informationExtractor':
    default:
      return { client: createDeepSeekV3(), modelName: 'deepseek-chat' }
  }
}
