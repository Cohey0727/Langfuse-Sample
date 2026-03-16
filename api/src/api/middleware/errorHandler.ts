import type { ErrorHandler } from 'hono'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

export const errorHandler: ErrorHandler = (err, c) => {
  const raw = 'status' in err && typeof err.status === 'number' ? err.status : 500
  const status = (raw >= 400 && raw <= 599 ? raw : 500) as ContentfulStatusCode
  const message = err.message || 'Internal Server Error'

  return c.json({ error: message }, status)
}
