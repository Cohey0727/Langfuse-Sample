import { createApp } from './server'
import { migrate } from '../db/migrate'

const PORT = parseInt(process.env.API_PORT || '5602', 10)
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5600'

await migrate()

const app = createApp(CORS_ORIGIN)

export default {
  port: PORT,
  fetch: app.fetch,
}

Bun.write(Bun.stderr, `API server running on http://localhost:${PORT}\n`)
