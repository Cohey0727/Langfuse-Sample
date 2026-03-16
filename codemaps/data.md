<!-- Freshness: 2026-03-16 -->

# Data Models and Schemas

## Job System Types (`api/src/api/jobs/types.ts`)

### `Job`
```ts
interface Job {
  jobId: string
  status: JobStatus          // 'queued' | 'running' | 'completed' | 'failed'
  input: JobInput
  progress: JobProgress
  result: string | null      // Final markdown report
  error: string | null
  createdAt: string          // ISO 8601
  updatedAt: string
}
```

### `JobInput`
```ts
interface JobInput {
  topic: string
  userContext: string
  maxIterations: number
}
```

### `JobProgress`
```ts
interface JobProgress {
  iterationCount: number
  maxIterations: number
  completedNodes: NodeName[]
  activeNodes: NodeName[]
  factCount: number
  sourceCount: number
}
```

### `NodeName`
```ts
type NodeName = 'queryPlanner' | 'webSearcher' | 'newsSearcher' | 'socialSearcher'
  | 'financeSearcher' | 'informationExtractor' | 'gapAnalyzer' | 'reportWriter'
```

## API Request Schema (`api/src/api/schemas/research.ts`)
```ts
researchRequestSchema = z.object({
  topic: z.string().min(1).max(200)
  userContext: z.string().max(2000).optional().default('')
  maxIterations: z.number().int().min(1).max(10).optional().default(4)
})
```

## Core Domain Types

### `SearchResult` (`api/src/tools/types.ts`)
```ts
interface SearchResult {
  source: string      // "tavily" | "brave" | "theNewsApi" | "reddit" | "bluesky" | "polygon" | "fmp" | "firecrawl"
  title: string
  content: string
  url: string
  metadata: Record<string, unknown>
  timestamp: string   // ISO 8601
}
```

### `ResearchPlan` (`api/src/graph/state.ts`)
```ts
interface ResearchPlan {
  queries: string[]       // 1-10 search queries
  ticker?: string         // Stock ticker (e.g., "AAPL")
  focusAreas: string[]    // Research focus areas
}
```

### `ExtractedFact` (`api/src/graph/state.ts`)
```ts
interface ExtractedFact {
  claim: string        // Factual claim text
  source: string       // Source attribution
  confidence: number   // 0.0-1.0
  category: string     // "fundamentals" | "news" | "sentiment" | "competition" | "risk" | "financial" | "technical"
}
```

## Graph State (`ResearchState`)

| Field | Type | Reducer | Default |
|-------|------|---------|---------|
| `topic` | `string` | identity | - |
| `userContext` | `string` | replace | `""` |
| `researchPlan` | `ResearchPlan` | replace | `{ queries: [], focusAreas: [] }` |
| `searchResults` | `SearchResult[]` | append | `[]` |
| `extractedFacts` | `ExtractedFact[]` | append | `[]` |
| `gaps` | `string[]` | replace | `[]` |
| `iterationCount` | `number` | replace | `0` |
| `maxIterations` | `number` | replace | `4` |
| `traceId` | `string` | replace | `""` |
| `finalReport` | `string` | replace | `""` |

## CLI Input Schema (`api/src/index.ts`)
```ts
{ topic: string, userContext?: string, maxIterations?: number (1-10, default 4) }
```

## External API Response Types

### Polygon.io
- `TickerDetails`: Company info (name, description, market_cap, employees)
- `AggregatesResponse`: OHLCV price bars
- `TickerNewsResponse`: News articles

### FMP (Financial Modeling Prep)
- `CompanyProfile`: Company fundamentals
- `IncomeStatement`: Revenue, net income, EPS
- `KeyMetric`: P/E, P/B, D/E, ROE, dividend yield

### Social
- `RedditPost`: Title, selftext, score, comments, subreddit
- `BlueskyPost`: Author, text, likes, reposts

## Data Flow
```
Browser POST /api/research -> Job created (queued)
  -> Graph stream: topic -> queries (LLM) -> SearchResult[] (APIs) -> ExtractedFact[] (LLM) -> gaps (LLM) -> loop or report (LLM)
  -> Job updated (completed with finalReport)
Browser GET /api/research/:id -> Poll job status/progress/result
```

## Storage
- Jobs: in-memory Map (1h TTL, 10min cleanup)
- Graph state: in-memory within LangGraph
- Langfuse: PostgreSQL via Docker (port 5611)
- No application-level persistent database
