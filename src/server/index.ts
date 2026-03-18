import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'
import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { WebSocketServer, WebSocket } from 'ws'
import { scan } from './scanner.js'
import { createApi } from './api.js'
import { enrichAgent, enrichSkill, enrichInstruction, enrichMemory } from './parser.js'
import { createWatcher } from './watcher.js'
import type { ScanResult } from '../types.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadDashboardHtml(): string {
  const candidates = [
    join(__dirname, '../dashboard/index.html'),
    join(__dirname, '../../dist/dashboard/index.html'),
  ]
  for (const p of candidates) {
    if (existsSync(p)) return readFileSync(p, 'utf-8')
  }
  return '<html><body><h1>Dashboard not built — run <code>pnpm build:dashboard</code></h1></body></html>'
}

export interface ServerOptions {
  port?: number
  host?: string
  cwd?: string
}

export async function startServer(options: ServerOptions = {}) {
  const { port = 3333, host = 'localhost', cwd = process.cwd() } = options

  let scanResult: ScanResult = await runScan(cwd)

  const api = createApi(() => scanResult)
  const app = new Hono()

  app.route('/', api)
  app.get('*', (c) => c.html(loadDashboardHtml()))

  const clients = new Set<WebSocket>()

  function broadcast(message: unknown) {
    const data = JSON.stringify(message)
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) client.send(data)
    }
  }

  const server = serve({ fetch: app.fetch, port, hostname: host }, () => {
    console.log(`ClaudePal running at http://${host}:${port}`)
  })

  // Attach WebSocket server to the same underlying http.Server
  const wss = new WebSocketServer({ server: server as unknown as ReturnType<typeof createServer> })

  wss.on('connection', (ws) => {
    clients.add(ws)
    ws.on('close', () => clients.delete(ws))
    ws.send(JSON.stringify({ type: 'refresh', data: scanResult }))
  })

  const watcher = createWatcher(cwd, async () => {
    scanResult = await runScan(cwd)
    broadcast({ type: 'refresh', data: scanResult })
  })

  return {
    async rescan() {
      scanResult = await runScan(cwd)
      broadcast({ type: 'refresh', data: scanResult })
    },
    broadcast,
    close() {
      watcher.close()
      wss.close()
      server.close()
    },
  }
}

async function runScan(cwd: string): Promise<ScanResult> {
  const result = await scan(cwd)
  result.agents = result.agents.map(enrichAgent)
  result.skills = result.skills.map(enrichSkill)
  result.instructions = result.instructions.map(enrichInstruction)
  result.memory = result.memory.map(enrichMemory)
  return result
}
