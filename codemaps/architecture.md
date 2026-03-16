<!-- Freshness: 2026-03-16 -->

# Architecture Overview

## System Type
Full-stack stock/company research application: LangGraph multi-agent pipeline + React SPA + HTTP API.

## Tech Stack

### Backend (`api/`)
- Runtime: Bun + TypeScript (ESM)
- HTTP: Hono (lightweight web framework)
- Orchestration: LangGraph (`@langchain/langgraph`)
- LLMs: Anthropic Claude, Google Gemini, DeepSeek (via OpenAI compat)
- Observability: Langfuse (self-hosted)
- Validation: Zod v4
- Testing: Vitest

### Frontend (`web/`)
- Runtime: React 19 + Vite 8
- Styling: Vanilla Extract (zero-runtime CSS-in-JS)
- Markdown: react-markdown + remark-gfm
- Utilities: clsx

### Infrastructure
- Reverse Proxy: Caddy (port 5600)
- Containers: Docker Compose (api, caddy, langfuse, postgres)
- Linting: ESLint + Prettier + Lefthook

## Entry Points
- CLI: `api/src/index.ts` → `runResearch(input)` → `buildResearchGraph().invoke(state)`
- HTTP: `api/src/api/main.ts` → Hono server (port 5602)
- Web: `web/src/main.tsx` → React DOM mount

## Module Dependency Graph

```
api/src/api/main.ts (HTTP entry)
  -> api/server.ts (createApp)
     -> routes/research.ts -> jobs/runner.ts -> graph/index.ts
     -> routes/health.ts
     -> middleware/cors.ts, errorHandler.ts

api/src/index.ts (CLI entry)
  -> graph/index.ts (buildResearchGraph)
  -> observability/langfuse.ts (tracing)

graph/index.ts
  -> graph/state.ts (ResearchState annotation)
  -> graph/nodes/* (8 node functions)
     -> llm/router.ts (callModel) [queryPlanner, informationExtractor, gapAnalyzer, reportWriter]
     -> tools/* (data fetching) [webSearcher, newsSearcher, socialSearcher, financeSearcher]

llm/router.ts
  -> llm/clients.ts (createClientForNode)
  -> observability/langfuse.ts (generation tracking)

tools/*
  -> tools/types.ts (SearchResult interface)
  -> tools/rateLimiter.ts (polygon only)

web/src/main.tsx
  -> App.tsx -> RootLayout -> ResearchPage
     -> useResearchJob (hook) -> api/client.ts (HTTP calls)
     -> ResearchForm, ProgressTracker, ReportViewer (organisms)
     -> Button, Input, Card, etc. (atoms)
  -> configs/theme.css.ts (global theme)
```

## Graph Flow

```
START -> queryPlanner -> [webSearcher, newsSearcher, socialSearcher, financeSearcher] (parallel via Send[])
      -> informationExtractor -> gapAnalyzer -> (loop back to queryPlanner OR reportWriter) -> END
```

- Max iterations: configurable (default 4)
- Loop condition: `gaps.length > 0 && iterationCount < maxIterations`

## HTTP API Flow

```
POST /api/research -> create job (202) -> async executeResearchJob -> graph stream
GET /api/research/:id -> poll job status/progress/result
GET /api/health -> { status: 'ok' }
```

- Jobs: in-memory Map store, 1h TTL, 10min cleanup interval
- Polling: frontend polls every 2s

## Infrastructure

```
Browser -> :5600 Caddy -> /api/* -> api:5602 (Hono/Bun)
                       -> /*     -> host.docker.internal:5601 (Vite dev)

Docker Compose:
  caddy (port 5600) -> api (5602), web dev (5601)
  langfuse-server (5610) -> langfuse-db postgres (5611)
```

## Key Patterns
- Immutable state (readonly interfaces, spread reducers)
- LLM output: JSON extraction via regex + Zod parse
- Graceful degradation: optional APIs return [] on failure
- Client caching: LLM clients cached per node name
- Rate limiting: sliding-window for Polygon API (5 req/min)
- Async jobs: fire-and-forget with polling
- Component hierarchy: Atoms → Organisms → Pages → Layout → App

## File Count
- Backend source: ~30 files
- Backend tests: ~8 files
- Frontend source: ~25 files (components, hooks, types, styles)
- Config/infra: ~10 files
