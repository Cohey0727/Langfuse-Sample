import type { ResearchStateType } from '../state'
import { searchReddit } from '../../tools/reddit'
import { searchBluesky } from '../../tools/bluesky'

export async function socialSearcher(
  state: ResearchStateType,
): Promise<Partial<ResearchStateType>> {
  const [redditResults, blueskyResults] = await Promise.all([
    searchReddit(state.researchPlan.queries),
    searchBluesky(state.researchPlan.queries),
  ])

  return {
    searchResults: [...redditResults, ...blueskyResults],
  }
}
