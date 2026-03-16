import { HumanMessage, SystemMessage } from '@langchain/core/messages'
import { createClientForNode } from '../../llm/clients'
import { getParentJobContext } from '../../db/repository'
import { updateJobStatus, completeJob, failJob } from './store'

export async function executeDirectAnswer(
  jobId: string,
  input: { topic: string; parentJobId: string },
): Promise<void> {
  try {
    await updateJobStatus(jobId, 'running')

    const parentContext = await getParentJobContext(input.parentJobId)
    if (!parentContext) {
      await failJob(jobId, 'Parent job context not found')
      return
    }

    const { client } = createClientForNode('reportWriter')

    const systemPrompt = `You are a helpful research assistant. You have access to a previously generated research report. Answer the user's request based on the report content. Output in Markdown format. If the user asks for translation, translate the entire report faithfully.`

    const userPrompt = `=== Research Report ===
${parentContext.report}

=== User Request ===
${input.topic}`

    const response = await client.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userPrompt),
    ])

    const content =
      typeof response.content === 'string' ? response.content : JSON.stringify(response.content)

    await completeJob(jobId, content)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    await failJob(jobId, message)
  }
}
