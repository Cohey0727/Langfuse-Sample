import { z } from 'zod'
import { buildResearchGraph } from './graph/index.js'
import { createTrace, flushLangfuse } from './observability/langfuse.js'

const inputSchema = z.object({
  topic: z.string().min(1, 'Topic is required'),
  userContext: z.string().optional().default(''),
  maxIterations: z.number().int().min(1).max(10).optional().default(4),
})

export type ResearchInput = z.infer<typeof inputSchema>

export async function runResearch(input: ResearchInput): Promise<string> {
  const validated = inputSchema.parse(input)
  const traceId = crypto.randomUUID()

  const _trace = createTrace({
    name: 'stock-research',
    metadata: {
      topic: validated.topic,
      userContext: validated.userContext,
      maxIterations: validated.maxIterations,
    },
  })

  const graph = buildResearchGraph()

  const result = await graph.invoke({
    topic: validated.topic,
    userContext: validated.userContext,
    maxIterations: validated.maxIterations,
    traceId,
  })

  await flushLangfuse()

  return result.finalReport
}

if (import.meta.main) {
  const topic = process.argv[2]
  if (!topic) {
    console.error('Usage: bun run src/index.ts <topic> [context]')
    process.exit(1)
  }

  const userContext = process.argv[3] || ''

  console.error(`Starting research on: ${topic}`)
  console.error('---')

  runResearch({ topic, userContext, maxIterations: 4 })
    .then((report) => {
      process.stdout.write(report + '\n')
    })
    .catch((error) => {
      console.error('Research failed:', error)
      process.exit(1)
    })
}
