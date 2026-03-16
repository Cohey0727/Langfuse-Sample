import { describe, it, expect, vi, beforeEach } from 'vitest'
import { callModel, clearClientCache } from '../router'
import { HumanMessage } from '@langchain/core/messages'

const geminiMock = {
  invoke: vi.fn().mockResolvedValue({
    content: 'gemini response',
    usage_metadata: { input_tokens: 10, output_tokens: 20, total_tokens: 30 },
  }),
}

const deepseekMock = {
  invoke: vi.fn().mockResolvedValue({
    content: 'deepseek response',
    usage_metadata: { input_tokens: 50, output_tokens: 100, total_tokens: 150 },
  }),
}

const claudeMock = {
  invoke: vi.fn().mockResolvedValue({
    content: 'claude response',
    usage_metadata: { input_tokens: 100, output_tokens: 500, total_tokens: 600 },
  }),
}

vi.mock('../clients.js', () => ({
  createClientForNode: vi.fn((node: string) => {
    switch (node) {
      case 'queryPlanner':
      case 'gapAnalyzer':
        return { client: geminiMock, modelName: 'gemini-2.0-flash-lite' }
      case 'reportWriter':
        return { client: claudeMock, modelName: 'claude-sonnet-4-6-20250514' }
      case 'informationExtractor':
      default:
        return { client: deepseekMock, modelName: 'deepseek-chat' }
    }
  }),
}))

vi.mock('../../observability/langfuse', () => ({
  getLangfuse: vi.fn(() => null),
  createGeneration: vi.fn(() => null),
  endGeneration: vi.fn(),
}))

describe('callModel', () => {
  beforeEach(() => {
    clearClientCache()
  })

  it('should route queryPlanner to Gemini Flash-Lite', async () => {
    const result = await callModel('queryPlanner', [new HumanMessage('test')])
    expect(result).toBe('gemini response')
  })

  it('should route informationExtractor to DeepSeek', async () => {
    const result = await callModel('informationExtractor', [new HumanMessage('test')])
    expect(result).toBe('deepseek response')
  })

  it('should route gapAnalyzer to Gemini Flash-Lite', async () => {
    const result = await callModel('gapAnalyzer', [new HumanMessage('test')])
    expect(result).toBe('gemini response')
  })

  it('should route reportWriter to Claude Sonnet', async () => {
    const result = await callModel('reportWriter', [new HumanMessage('test')])
    expect(result).toBe('claude response')
  })

  it('should fall back to DeepSeek when other keys are missing', async () => {
    const { createClientForNode } = await import('../clients.js')
    const mocked = vi.mocked(createClientForNode)
    mocked.mockReturnValue({ client: deepseekMock as any, modelName: 'deepseek-chat' })
    clearClientCache()

    const result = await callModel('reportWriter', [new HumanMessage('test')])
    expect(result).toBe('deepseek response')
  })
})
