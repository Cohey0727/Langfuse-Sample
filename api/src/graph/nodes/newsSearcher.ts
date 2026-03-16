import type { ResearchStateType } from '../state'
import { searchNews } from '../../tools/theNewsApi'

export async function newsSearcher(state: ResearchStateType): Promise<Partial<ResearchStateType>> {
  const results = await searchNews(state.researchPlan.queries)
  return { searchResults: [...results] }
}
