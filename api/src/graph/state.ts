import { Annotation } from '@langchain/langgraph'
import type { SearchResult } from '../tools/types'

export interface ResearchPlan {
  readonly queries: readonly string[]
  readonly ticker?: string
  readonly focusAreas: readonly string[]
}

export interface ExtractedFact {
  readonly claim: string
  readonly source: string
  readonly confidence: number
  readonly category: string
}

export const ResearchState = Annotation.Root({
  topic: Annotation<string>(),
  userContext: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => '',
  }),
  researchPlan: Annotation<ResearchPlan>({
    reducer: (_prev, next) => next,
    default: () => ({ queries: [], focusAreas: [] }),
  }),
  searchResults: Annotation<readonly SearchResult[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  extractedFacts: Annotation<readonly ExtractedFact[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  gaps: Annotation<readonly string[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  iterationCount: Annotation<number>({
    reducer: (_prev, next) => next,
    default: () => 0,
  }),
  maxIterations: Annotation<number>({
    reducer: (_prev, next) => next,
    default: () => 4,
  }),
  traceId: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => '',
  }),
  finalReport: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => '',
  }),
})

export type ResearchStateType = typeof ResearchState.State
