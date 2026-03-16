import type { ResearchStateType } from '../state'
import { getStockData } from '../../tools/polygon'
import { getFinancials } from '../../tools/fmp'

export async function financeSearcher(
  state: ResearchStateType,
): Promise<Partial<ResearchStateType>> {
  const ticker = state.researchPlan.ticker
  if (!ticker) {
    return { searchResults: [] }
  }

  const [polygonResults, fmpResults] = await Promise.all([
    getStockData(ticker),
    getFinancials(ticker),
  ])

  return {
    searchResults: [...polygonResults, ...fmpResults],
  }
}
