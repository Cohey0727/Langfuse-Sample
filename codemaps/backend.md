<!-- Freshness: 2026-03-16 -->

# Backend Structure

## HTTP API Layer (`src/api/`)

### `main.ts` - Server Entry
- Bun.serve on port 5602
- Creates Hono app, sets up job cleanup interval (10 min)

### `server.ts` - App Factory
- `createApp(corsOrigin)`: Hono instance with middleware + routes

### Routes (`src/api/routes/`)

| Route | Method | Handler |
|-------|--------|---------|
| `/api/health` | GET | `{ status: 'ok', timestamp }` |
| `/api/research` | POST | Validate input → create job → async execute → 202 `{ jobId, status, createdAt }` |
| `/api/research/:id` | GET | Return full Job object |

### Middleware (`src/api/middleware/`)
- `cors.ts`: CORS via Hono built-in (GET/POST, Content-Type)
- `errorHandler.ts`: Catch-all error → JSON response

### Schemas (`src/api/schemas/`)
- `research.ts`: `researchRequestSchema` (Zod) — topic, userContext, maxIterations

## Job System (`src/api/jobs/`)

### `types.ts` - Type Definitions
- `JobStatus`: `'queued' | 'running' | 'completed' | 'failed'`
- `NodeName`: All 8 graph node names
- `Job`: Full job structure (id, status, input, progress, result, error, timestamps)
- `JobProgress`: iterationCount, maxIterations, completedNodes, activeNodes, factCount, sourceCount

### `store.ts` - In-Memory Job Store
- `Map<string, Job>` global store
- Exports: `createJob`, `getJob`, `updateJobStatus`, `updateJobProgress`, `completeJob`, `failJob`, `cleanExpiredJobs` (TTL 1h), `clearAllJobs`, `getAllJobs`

### `runner.ts` - Async Job Executor
- `executeResearchJob(jobId, input)`: Streams graph with `streamMode: 'updates'`
- Tracks node completions, counts facts/sources from outputs
- Calls `flushLangfuse()` on completion

## Graph Layer (`src/graph/`)

### `state.ts` - State Definition
- `ResearchState`: LangGraph Annotation.Root with reducers
- Types: `ResearchPlan`, `ExtractedFact`
- Shared interface: `ResearchStateType`

### `index.ts` - Graph Builder
- `buildResearchGraph()`: StateGraph construction + compilation
- `dispatchSearchers()`: Fan-out via Send[] to 4 parallel searchers
- `shouldContinueResearch()`: Conditional edge (loop vs report)

### Nodes (`src/graph/nodes/`)

| Node | LLM | Tools | Purpose |
|------|-----|-------|---------|
| `queryPlanner` | Gemini Flash Lite / DeepSeek | - | Generate search queries from topic |
| `webSearcher` | - | Tavily, Brave | General web search |
| `newsSearcher` | - | TheNewsAPI | News articles |
| `socialSearcher` | - | Reddit, Bluesky | Social sentiment |
| `financeSearcher` | - | Polygon, FMP | Stock data + financials |
| `informationExtractor` | DeepSeek | - | Extract structured facts from results |
| `gapAnalyzer` | Gemini Flash Lite / DeepSeek | - | Assess research completeness |
| `reportWriter` | Claude Sonnet / DeepSeek | - | Generate final Markdown report |

## LLM Layer (`src/llm/`)

### `clients.ts` - Client Factory
- `createGeminiFlashLite()`: Google AI (optional)
- `createDeepSeekV3()`: DeepSeek via OpenAI SDK (required)
- `createClaudeSonnet()`: Anthropic (optional)
- `createClientForNode(node)`: Routing logic per node

### `router.ts` - LLM Router
- `callModel(node, messages)`: Cached client lookup + invoke + Langfuse tracking
- `clearClientCache()`: Reset for testing

## Tools Layer (`src/tools/`)

| Tool | Export | Source |
|------|--------|--------|
| `tavily.ts` | `searchWeb(queries)` | Tavily API (5 results/query) |
| `brave.ts` | `searchBrave(queries)` | Brave Search (optional) |
| `theNewsApi.ts` | `searchNews(queries)` | TheNewsAPI (English, 5/query) |
| `reddit.ts` | `searchReddit(queries)` | Reddit OAuth (WSB, stocks, investing) |
| `bluesky.ts` | `searchBluesky(queries)` | Bluesky ATP session auth |
| `polygon.ts` | `getStockData(ticker)` | Polygon.io (rate limited 5/min) |
| `fmp.ts` | `getFinancials(ticker)` | FMP (profile, income, metrics) |
| `firecrawl.ts` | `extractContent(urls)` | Firecrawl (optional, 5000 char limit) |
| `rateLimiter.ts` | `createRateLimiter(max, window)` | Sliding-window limiter |

## Observability (`src/observability/`)

### `langfuse.ts` - Tracing
- Singleton Langfuse client (lazy init)
- `createTrace()`, `createGeneration()`, `endGeneration()`, `flushLangfuse()`
- All optional (returns null if keys not configured)

## Config (`src/config.ts`)
- Zod-validated env vars (12 API keys + 3 Langfuse settings)
- Required: TAVILY, THE_NEWS_API, REDDIT, POLYGON, FMP, DEEPSEEK
- Optional: BRAVE, BLUESKY, FIRECRAWL, GOOGLE, ANTHROPIC, LANGFUSE
