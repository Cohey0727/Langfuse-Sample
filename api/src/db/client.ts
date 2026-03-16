import postgres from 'postgres'

let sql: ReturnType<typeof postgres> | null = null

export function getDb(): ReturnType<typeof postgres> {
  if (sql) return sql

  const url = process.env.DATABASE_URL || 'postgresql://langfuse:langfuse@localhost:5611/research'
  sql = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  })

  return sql
}

export async function closeDb(): Promise<void> {
  if (sql) {
    await sql.end()
    sql = null
  }
}
