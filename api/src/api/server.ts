import { Hono } from 'hono'
import { health } from './routes/health.js'
import { research } from './routes/research.js'
import { errorHandler } from './middleware/errorHandler.js'
import { createCorsMiddleware } from './middleware/cors.js'

export function createApp(corsOrigin = 'http://localhost:5600') {
  const app = new Hono()

  app.use('*', createCorsMiddleware(corsOrigin))
  app.onError(errorHandler)

  app.route('', health)
  app.route('', research)

  return app
}
