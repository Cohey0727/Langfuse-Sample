import { getDb } from './client'

export async function migrate(): Promise<void> {
  const sql = getDb()

  await sql`
    CREATE TABLE IF NOT EXISTS jobs (
      job_id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'queued',
      topic TEXT NOT NULL,
      user_context TEXT NOT NULL DEFAULT '',
      max_iterations INTEGER NOT NULL DEFAULT 4,
      iteration_count INTEGER NOT NULL DEFAULT 0,
      completed_nodes JSONB NOT NULL DEFAULT '[]',
      active_nodes JSONB NOT NULL DEFAULT '[]',
      fact_count INTEGER NOT NULL DEFAULT 0,
      source_count INTEGER NOT NULL DEFAULT 0,
      parent_job_id TEXT REFERENCES jobs(job_id) ON DELETE SET NULL,
      result TEXT,
      error TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS search_results (
      id SERIAL PRIMARY KEY,
      job_id TEXT NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
      source TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '',
      metadata JSONB NOT NULL DEFAULT '{}',
      timestamp TEXT NOT NULL DEFAULT '',
      iteration INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS extracted_facts (
      id SERIAL PRIMARY KEY,
      job_id TEXT NOT NULL REFERENCES jobs(job_id) ON DELETE CASCADE,
      claim TEXT NOT NULL,
      source TEXT NOT NULL,
      confidence REAL NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT '',
      iteration INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    ALTER TABLE jobs ADD COLUMN IF NOT EXISTS token_usage JSONB NOT NULL DEFAULT '{}'
  `

  await sql`
    CREATE INDEX IF NOT EXISTS idx_jobs_parent_job_id ON jobs(parent_job_id)
  `

  await sql`
    CREATE INDEX IF NOT EXISTS idx_search_results_job_id ON search_results(job_id)
  `

  await sql`
    CREATE INDEX IF NOT EXISTS idx_extracted_facts_job_id ON extracted_facts(job_id)
  `
}
