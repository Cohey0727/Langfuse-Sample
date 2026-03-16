import { Hono } from 'hono'
import { researchRequestSchema } from '../schemas/research'
import { createJob, getAllJobs, getJob } from '../jobs/store'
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

research.get('/api/research', async (c) => {
  const jobs = await getAllJobs()

  // Group into threads: root jobs (no parent) become thread heads
  // Child jobs are nested under their parent
  const threadMap = new Map<
    string,
    { root: (typeof jobs)[number]; children: (typeof jobs)[number][] }
  >()
  const childJobIds = new Set<string>()

  // First pass: identify all children
  for (const job of jobs) {
    if (job.parentJobId) {
      childJobIds.add(job.jobId)
    }
  }

  // Second pass: build threads
  for (const job of jobs) {
    if (!job.parentJobId) {
      // Root job
      if (!threadMap.has(job.jobId)) {
        threadMap.set(job.jobId, { root: job, children: [] })
      } else {
        threadMap.get(job.jobId)!.root = job
      }
    } else {
      // Find the root ancestor
      let rootId = job.parentJobId
      const visited = new Set<string>()
      while (true) {
        visited.add(rootId)
        const parent = jobs.find((j) => j.jobId === rootId)
        if (!parent || !parent.parentJobId || visited.has(parent.parentJobId)) break
        rootId = parent.parentJobId
      }

      if (!threadMap.has(rootId)) {
        const rootJob = jobs.find((j) => j.jobId === rootId)
        threadMap.set(rootId, { root: rootJob!, children: [job] })
      } else {
        threadMap.get(rootId)!.children.push(job)
      }
    }
  }

  // Convert to array, sort children by created_at
  const threads = Array.from(threadMap.values())
    .map((t) => ({
      ...t,
      children: t.children.sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    }))
    .sort((a, b) => new Date(b.root.createdAt).getTime() - new Date(a.root.createdAt).getTime())

  return c.json({ threads })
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
