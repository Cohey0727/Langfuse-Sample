import { cors as honoCors } from 'hono/cors'

export function createCorsMiddleware(origin: string) {
  return honoCors({
    origin,
    allowMethods: ['GET', 'POST'],
    allowHeaders: ['Content-Type'],
  })
}
