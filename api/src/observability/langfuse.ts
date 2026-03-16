import { Langfuse } from 'langfuse'

let langfuseInstance: Langfuse | null = null

export function getLangfuse(): Langfuse | null {
  if (langfuseInstance) return langfuseInstance

  const secretKey = process.env.LANGFUSE_SECRET_KEY
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY
  const baseUrl = process.env.LANGFUSE_BASEURL

  if (!secretKey || !publicKey) return null

  langfuseInstance = new Langfuse({
    secretKey,
    publicKey,
    baseUrl: baseUrl || 'http://localhost:5610',
  })

  return langfuseInstance
}

export function createTrace(params: {
  id?: string
  name: string
  metadata?: Record<string, unknown>
}) {
  const langfuse = getLangfuse()
  if (!langfuse) return null
  return langfuse.trace(params)
}

export function createGeneration(
  trace: ReturnType<typeof createTrace>,
  params: {
    name: string
    model: string
    input: unknown
  },
) {
  if (!trace) return null
  return trace.generation(params)
}

export function endGeneration(
  generation: ReturnType<typeof createGeneration>,
  params: {
    output: unknown
    usage?: {
      promptTokens?: number
      completionTokens?: number
      totalTokens?: number
    }
  },
) {
  if (!generation) return
  generation.end(params)
}

export async function flushLangfuse(): Promise<void> {
  const langfuse = getLangfuse()
  if (langfuse) {
    await langfuse.flushAsync()
  }
}
