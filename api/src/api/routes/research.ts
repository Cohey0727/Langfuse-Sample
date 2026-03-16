import { Hono } from 'hono'
import { researchRequestSchema } from '../schemas/research'
import { createJob, getJob } from '../jobs/store'
import { executeResearchJob } from '../jobs/runner'
import { executeDirectAnswer } from '../jobs/directAnswer'
import { classifyIntent, type IntentType } from '../jobs/classifier'
import { getJobSources } from '../../db/repository'

const research = new Hono()

research.post('/api/research', async (c) => {
  let body: unknown
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const parsed = researchRequestSchema.safeParse(body)

  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message).join(', ')
    return c.json({ error: errors }, 400)
  }

  const { topic, userContext, maxIterations, currentJobId } = parsed.data
  let { parentJobId } = parsed.data
  let intent: IntentType = 'new_research'

  if (currentJobId) {
    const currentJob = await getJob(currentJobId)
    if (currentJob && currentJob.status === 'completed') {
      intent = await classifyIntent(topic, currentJob.input.topic)
      if (intent === 'follow_up' || intent === 'direct') {
        parentJobId = currentJobId
      }
    }
  }

  if (parentJobId) {
    const parentJob = await getJob(parentJobId)
    if (!parentJob) {
      return c.json({ error: 'Parent job not found' }, 404)
    }
    if (parentJob.status !== 'completed') {
      return c.json({ error: 'Parent job is not completed yet' }, 409)
    }
  }

  const jobId = crypto.randomUUID()
  const job = await createJob(jobId, { topic, userContext, maxIterations }, parentJobId)

  if (intent === 'direct' && parentJobId) {
    executeDirectAnswer(jobId, { topic, parentJobId }).catch(() => {})
  } else {
    executeResearchJob(jobId, { topic, userContext, maxIterations, parentJobId }).catch(() => {})
  }

  return c.json(
    {
      jobId: job.jobId,
      status: job.status,
      createdAt: job.createdAt,
      intent,
    },
    202,
  )
})

research.get('/api/research/:id', async (c) => {
  const jobId = c.req.param('id')
  const job = await getJob(jobId)

  if (!job) {
    return c.json({ error: 'Job not found' }, 404)
  }

  return c.json(job)
})

research.get('/api/research/:id/sources', async (c) => {
  const jobId = c.req.param('id')
  const job = await getJob(jobId)

  if (!job) {
    return c.json({ error: 'Job not found' }, 404)
  }

  const sources = await getJobSources(jobId)
  return c.json({ sources })
})

export { research }
