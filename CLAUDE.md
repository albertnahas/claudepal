# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is ClaudePal

A CLI tool (`claudepal`) that launches a local web dashboard to visualize Claude Code's `.claude` directory structures. It scans three configuration layers (managed, project, global) and presents agents, skills, rules, hooks, MCP servers, plugins, settings, instructions, and memory in a unified UI with real-time file watching.

## Commands

```bash
pnpm dev                 # Run CLI in dev mode (tsx, auto-reloads server)
pnpm build               # Full build: dashboard + server
pnpm build:dashboard     # Vite build → dist/dashboard/index.html (single-file)
pnpm build:server        # tsup build → dist/server/index.js + dist/bin/claudepal.js
```

The CLI accepts `--port <number>` (default 3333), `--host <string>` (default localhost), `--no-open` (skip browser).

## Architecture

Two independent build targets sharing types:

### Server (`src/server/`, built with tsup → ESM, Node 20)
- **`scanner.ts`** — Reads all three layers: managed (`/Library/Application Support/ClaudeCode`), project (`<cwd>/.claude`), global (`~/.claude`). Produces a `ScanResult` containing every entity type. Resolves symlinks for plugin directories.
- **`parser.ts`** — Enriches raw scan results by parsing YAML frontmatter (via `gray-matter`) from agent, skill, instruction, and memory markdown files.
- **`api.ts`** — Hono routes under `/api/*` (one GET per entity type). CORS enabled. Returns current scan result snapshot.
- **`watcher.ts`** — Chokidar file watcher on all three layers + `<cwd>/CLAUDE.md`. Debounced (300ms) triggers re-scan.
- **`index.ts`** — Orchestrator: starts Hono server, attaches WebSocket server (ws) on the same HTTP server, manages client set, broadcasts `{ type: 'refresh', data }` on file changes. Serves the dashboard as a catch-all HTML response.

### Dashboard (`dashboard/`, built with Vite → single inlined HTML file)
- React 19 + Tailwind CSS 4 SPA, dark mode, zinc palette
- `useWebSocket` hook — auto-reconnects with exponential backoff, receives `refresh`/`update` messages
- `useApi` hook — initial fetch from REST endpoints, then switches to WebSocket-pushed data
- Types are duplicated in `dashboard/src/types.ts` (mirror of `src/types.ts`)
- `vite-plugin-singlefile` inlines all assets into one HTML file so the server can serve it without static file handling

### Key design decisions
- Dashboard is built as a **single HTML file** — no static asset serving needed. The server reads `dist/dashboard/index.html` and serves it on the catch-all route.
- **WebSocket on same port** — the ws server piggybacks on Hono's underlying `http.Server`, so one port serves both REST API and real-time updates.
- **Three-layer scanning** — managed (system-wide Anthropic settings), project (cwd-scoped), global (user home). Each entity carries a `source: SourceLayer` tag for filtering.
- Types are defined in `src/types.ts` (server canonical) and duplicated in `dashboard/src/types.ts` — keep them in sync manually.
