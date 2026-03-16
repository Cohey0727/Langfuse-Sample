import { describe, it, expect } from 'vitest'
import { createRateLimiter } from '../rateLimiter'

describe('createRateLimiter', () => {
  it('should allow calls within the limit', async () => {
    const limiter = createRateLimiter(3, 1000)

    const start = Date.now()
    await limiter.acquire()
    await limiter.acquire()
    await limiter.acquire()
    const elapsed = Date.now() - start

    expect(elapsed).toBeLessThan(100)
  })

  it('should delay calls that exceed the limit', async () => {
    const limiter = createRateLimiter(2, 500)

    await limiter.acquire()
    await limiter.acquire()

    const start = Date.now()
    await limiter.acquire()
    const elapsed = Date.now() - start

    expect(elapsed).toBeGreaterThanOrEqual(400)
  })
})
