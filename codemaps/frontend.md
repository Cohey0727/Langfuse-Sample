<!-- Freshness: 2026-03-16 -->

# Frontend Structure

## Tech Stack
- React 19.2 + React-DOM 19.2
- Vite 8 (build tool)
- Vanilla Extract (zero-runtime CSS-in-JS, type-safe)
- react-markdown + remark-gfm (report rendering)
- clsx (classname utility)

## Entry & Root
- `main.tsx`: React DOM mount, imports global theme
- `App.tsx`: `RootLayout` → `ResearchPage`

## API Client (`src/api/client.ts`)
- Base URL: `/api` (proxied by Caddy)
- `startResearch(params)` → POST `/api/research` → `CreateJobResponse`
- `getResearchJob(jobId)` → GET `/api/research/:id` → `Job`

## Types (`src/types/job.ts`)
- Mirrors backend: `JobStatus`, `NodeName`, `Job`, `JobProgress`, `JobInput`, `CreateJobResponse`

## Hooks (`src/hooks/`)

### `useResearchJob.ts`
- `useResearchJob()`: Manages job lifecycle
- Returns: `{ job, isSubmitting, error, submit(), reset() }`
- Polling: 2s interval while job is queued/running
- Cleanup: stops polling on unmount or completion

## Component Hierarchy

```
App
  └─ RootLayout (header + content wrapper)
       └─ ResearchPage (orchestration)
            ├─ ResearchForm (input form) — shown when idle or done
            ├─ ProgressTracker (progress viz) — shown when running or done
            └─ ReportViewer (markdown render) — shown when completed
```

## Layouts (`src/components/layouts/`)

### `RootLayout/`
- Header: logo "Stock Research AI", subtext "Deep Research Engine"
- Uses Row/Col atoms for layout

## Pages (`src/components/pages/`)

### `ResearchPage/`
- Shows form when no job or job completed/failed
- Shows ProgressTracker when queued/running
- Shows error banner on failure
- Shows report + tracker on completion

## Organisms (`src/components/organisms/`)

### `ResearchForm/`
- Fields: Topic (required, text), Context (optional, textarea), Max Iterations (slider 1-10)
- Submit button with loading state

### `ProgressTracker/`
- Status label, iteration progress bar
- Node badges: completed (green), active (blue), pending (gray)
- Stats: fact count, source count
- Displays all 8 graph nodes

### `ReportViewer/`
- Renders finalReport markdown via react-markdown + remark-gfm
- Wrapped in Card component

## Atoms (`src/components/atoms/`)

| Atom | Props | Purpose |
|------|-------|---------|
| `Button` | variant (filled/outlined/ghost/secondary), size, loading, fullWidth | Reusable button |
| `Input` | label + native input attrs | Text input with label |
| `Textarea` | label, rows + native attrs | Multiline input |
| `Slider` | label, min, max, value, onChange | Range slider |
| `Card` | padding (xs-xl), elevated | Container with optional shadow |
| `Badge` | status (completed/active/pending) | Color-coded status badge |
| `Row` | gap, align, justify, wrap | Horizontal flex layout |
| `Col` | gap, align, justify | Vertical flex layout |

## Styling (`src/configs/theme.css.ts`)
- Vanilla Extract global theme variables
- Colors: body, primary, success, danger, warning, background, surface
- Spacing: xs-xxxl (4px-48px)
- Typography: xs to heading sizes, normal/medium/bold weights
- Borders: sm/md/lg/full radii
- Shadows: sm/md/lg
- Transitions: fast/normal/slow
- Fonts: system stack + mono
- Breakpoints: xs-xxl
- Each component has co-located `.css.ts` style file
