import { StateGraph, Send, END, START } from '@langchain/langgraph'
import { ResearchState, type ResearchStateType } from './state.js'
import {
  queryPlanner,
  webSearcher,
  newsSearcher,
  socialSearcher,
  financeSearcher,
  informationExtractor,
  gapAnalyzer,
  reportWriter,
} from './nodes/index.js'

function dispatchSearchers(state: ResearchStateType): Send[] {
  return [
    new Send('webSearcher', state),
    new Send('newsSearcher', state),
    new Send('socialSearcher', state),
    new Send('financeSearcher', state),
  ]
}

function shouldContinueResearch(state: ResearchStateType): 'queryPlanner' | 'reportWriter' {
  if (state.gaps.length > 0 && state.iterationCount < state.maxIterations) {
    return 'queryPlanner'
  }
  return 'reportWriter'
}

export function buildResearchGraph() {
  const graph = new StateGraph(ResearchState)
    .addNode('queryPlanner', queryPlanner)
    .addNode('webSearcher', webSearcher)
    .addNode('newsSearcher', newsSearcher)
    .addNode('socialSearcher', socialSearcher)
    .addNode('financeSearcher', financeSearcher)
    .addNode('informationExtractor', informationExtractor)
    .addNode('gapAnalyzer', gapAnalyzer)
    .addNode('reportWriter', reportWriter)

    .addEdge(START, 'queryPlanner')
    .addConditionalEdges('queryPlanner', dispatchSearchers, [
      'webSearcher',
      'newsSearcher',
      'socialSearcher',
      'financeSearcher',
    ])
    .addEdge('webSearcher', 'informationExtractor')
    .addEdge('newsSearcher', 'informationExtractor')
    .addEdge('socialSearcher', 'informationExtractor')
    .addEdge('financeSearcher', 'informationExtractor')
    .addEdge('informationExtractor', 'gapAnalyzer')
    .addConditionalEdges('gapAnalyzer', shouldContinueResearch, ['queryPlanner', 'reportWriter'])
    .addEdge('reportWriter', END)

  return graph.compile()
}
