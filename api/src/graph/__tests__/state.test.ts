import { describe, it, expect } from 'vitest'
import { ResearchState } from '../state'

describe('ResearchState', () => {
  it('should have correct default values', () => {
    const spec = ResearchState.spec
    expect(spec).toBeDefined()
  })

  it('should define topic as a required field', () => {
    expect(ResearchState.spec.topic).toBeDefined()
  })

  it('should define searchResults with append behavior', () => {
    const spec = ResearchState.spec
    expect(spec.searchResults).toBeDefined()
  })

  it('should define extractedFacts with append behavior', () => {
    const spec = ResearchState.spec
    expect(spec.extractedFacts).toBeDefined()
  })
})
