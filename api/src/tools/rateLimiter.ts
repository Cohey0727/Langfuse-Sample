export interface RateLimiter {
  acquire(): Promise<void>
}

export function createRateLimiter(maxCalls: number, windowMs: number): RateLimiter {
  const timestamps: number[] = []

  return {
    async acquire(): Promise<void> {
      const now = Date.now()
      const windowStart = now - windowMs

      // Remove expired timestamps
      while (timestamps.length > 0 && timestamps[0] < windowStart) {
        timestamps.shift()
      }

      if (timestamps.length >= maxCalls) {
        const oldestInWindow = timestamps[0]
        const waitTime = oldestInWindow + windowMs - now
        await new Promise((resolve) => setTimeout(resolve, waitTime))
      }

      timestamps.push(Date.now())
    },
  }
}
