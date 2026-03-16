# Stock Research AI - Task Runner
# Usage: just <recipe>

# Default recipe: show help
default:
    @just --list

# ─── Development ─────────────────────────────────────────

# Run the research tool with a topic
run topic *context:
    cd api && bun run src/index.ts "{{topic}}" "{{context}}"

# Start all services + frontend dev server
dev:
    mprocs --config mprocs/dev.yml

# Run CLI in watch mode
dev-cli:
    cd api && bun --watch run src/index.ts

# Start API server (Docker)
dev-api:
    docker compose up -d api

# Start API server (local, no Docker)
dev-api-local:
    cd api && bun --watch run src/api/main.ts

# Start frontend dev server
dev-web:
    cd web && bun run dev

# ─── Quality ─────────────────────────────────────────────

# Run all checks (typecheck + lint + format + test)
check:
    cd api && bun run check

# TypeScript type check
typecheck:
    cd api && bun run typecheck

# Lint source files
lint:
    cd api && bun run lint

# Lint and auto-fix
lint-fix:
    cd api && bun run lint:fix

# Check formatting
format-check:
    cd api && bun run format:check

# Format source files
format:
    cd api && bun run format

# Fix all auto-fixable issues (lint + format)
fix:
    cd api && bun run lint:fix
    cd api && bun run format

# ─── Testing ─────────────────────────────────────────────

# Run tests
test:
    cd api && bun run test

# Run tests in watch mode
test-watch:
    cd api && bun run test:watch

# Run tests with coverage report
test-coverage:
    cd api && bun run test:coverage

# ─── Build ───────────────────────────────────────────────

# Build for production
build:
    cd api && bun run build

# Clean build artifacts
clean:
    rm -rf api/dist api/coverage

# ─── Infrastructure ──────────────────────────────────────

# Start all services
up:
    docker compose up -d

# Stop all services
down:
    docker compose down

# View logs
logs *service:
    docker compose logs -f {{service}}

# ─── Setup ───────────────────────────────────────────────

# Install dependencies (api + web)
install:
    cd api && bun install
    cd web && bun install

# Initial project setup
setup: install
    bunx lefthook install
    @echo "Setup complete. Copy .env.example to .env and fill in API keys."

# Install git hooks
hooks:
    bunx lefthook install

# ─── CI Helpers ──────────────────────────────────────────

# Run CI pipeline locally
ci: typecheck lint format-check test
    @echo "CI passed."
