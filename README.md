# ClaudePal

A local web dashboard that visualizes your [Claude Code](https://docs.anthropic.com/en/docs/claude-code) `.claude` directory — agents, skills, rules, hooks, MCP servers, plugins, settings, instructions, and memory — all in one place.

![ClaudePal](https://img.shields.io/badge/Claude_Code-Visualizer-7c3aed?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-green?style=flat-square) ![Node](https://img.shields.io/badge/node-%3E%3D18-blue?style=flat-square)

## Features

- **Unified view** — Merges project-level (`.claude/`), global (`~/.claude/`), and managed configurations into a single dashboard
- **Live reload** — File watcher + WebSocket pushes updates instantly when `.claude` files change
- **Full coverage** — Agents, skills, rules, hooks, MCP servers, plugins, settings, instructions, and memory files
- **Markdown rendering** — View agent system prompts, skill definitions, rules, and memory content with full markdown support
- **Search & filter** — Global search across all sections, project-only toggle to focus on local config
- **Dark mode** — Clean, modern UI built with React and Tailwind CSS

## Quick Start

```bash
npx claudepal
```

This starts a local server at `http://localhost:3333` and opens your browser automatically.

## Installation

```bash
# Global install
npm install -g claudepal

# Or use directly with npx
npx claudepal
```

## Usage

```bash
# Default — port 3333, opens browser
claudepal

# Custom port
claudepal --port 4000

# Custom host
claudepal --host 0.0.0.0

# Skip auto-opening browser
claudepal --no-open
```

### Options

| Flag | Default | Description |
|------|---------|-------------|
| `-p, --port <number>` | `3333` | Port to listen on |
| `-H, --host <string>` | `localhost` | Host to bind to |
| `--no-open` | — | Skip opening browser on start |
| `-V, --version` | — | Show version |
| `-h, --help` | — | Show help |

## What It Scans

ClaudePal reads your Claude Code configuration from three layers:

| Layer | Location | Description |
|-------|----------|-------------|
| **Project** | `.claude/` in current directory | Project-specific configuration |
| **Global** | `~/.claude/` | User-wide defaults |
| **Managed** | Claude Code internal | Installed plugins and managed config |

### Sections

| Section | Source Files |
|---------|-------------|
| **Agents** | `agents/*.md` — Custom agent definitions with frontmatter |
| **Skills** | `skills/*/SKILL.md` — Slash command definitions |
| **Rules** | `rules/*.md` — Context rules and guidelines |
| **Hooks** | `settings.json` / `settings.local.json` — Event-driven automation |
| **MCP Servers** | `.mcp.json` — Model Context Protocol server configs |
| **Plugins** | `plugins/` — Installed plugin manifests |
| **Settings** | `settings.json` / `settings.local.json` — Permissions, model, env vars |
| **Instructions** | `CLAUDE.md` files — Project and global instructions |
| **Memory** | `memory/*.md` — Persistent memory files with typed frontmatter |

## Architecture

```
claudepal
├── bin/              CLI entry point (Commander)
├── src/server/       Hono HTTP server + WebSocket + file watcher
│   ├── scanner.ts    Discovers .claude dirs and parses all config files
│   ├── parser.ts     Extracts frontmatter, metadata, and content
│   ├── api.ts        REST API routes (/api/scan)
│   └── watcher.ts    Chokidar file watcher for live reload
├── dashboard/        React + Tailwind SPA (Vite, inlined to single HTML)
│   └── src/
│       ├── App.tsx
│       ├── components/   Section views (agents, skills, rules, etc.)
│       └── hooks/        useWebSocket, useApi
```

## Development

```bash
# Install dependencies
pnpm install

# Run in dev mode (tsx, no build needed)
pnpm dev

# Build for production
pnpm build

# Build dashboard only
pnpm build:dashboard

# Build server only
pnpm build:server
```

## Tech Stack

- **Server**: [Hono](https://hono.dev) + Node.js HTTP + WebSocket (`ws`)
- **Dashboard**: React 19 + Tailwind CSS 4 + Vite (single-file build)
- **CLI**: Commander
- **File watching**: Chokidar
- **Markdown**: gray-matter (frontmatter) + marked (rendering)

## License

MIT
