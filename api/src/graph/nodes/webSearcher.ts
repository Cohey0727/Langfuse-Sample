import type { ResearchStateType } from '../state'
import { searchWeb } from '../../tools/tavily'
import { searchBrave } from '../../tools/brave'

export async function webSearcher(state: ResearchStateType): Promise<Partial<ResearchStateType>> {
  const [tavilyResults, braveResults] = await Promise.all([
    searchWeb(state.researchPlan.queries),
    searchBrave(state.researchPlan.queries),
  ])
  return { searchResults: [...tavilyResults, ...braveResults] }
}
