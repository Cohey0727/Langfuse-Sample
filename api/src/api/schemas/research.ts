import { z } from 'zod'

export const researchRequestSchema = z.object({
  topic: z.string().min(1, 'Topic is required').max(200),
  userContext: z.string().max(2000).optional().default(''),
  maxIterations: z.number().int().min(1).max(10).optional().default(4),
  parentJobId: z.string().optional(),
  currentJobId: z.string().optional(),
})

export type ResearchRequest = z.infer<typeof researchRequestSchema>
