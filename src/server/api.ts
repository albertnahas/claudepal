import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { ScanResult } from '../types.js'

export function createApi(getResult: () => ScanResult) {
  const app = new Hono()

  app.use('*', cors())

  app.get('/api/overview', (c) => c.json(getResult().overview))
  app.get('/api/agents', (c) => c.json(getResult().agents))
  app.get('/api/skills', (c) => c.json(getResult().skills))
  app.get('/api/rules', (c) => c.json(getResult().rules))
  app.get('/api/hooks', (c) => c.json(getResult().hooks))
  app.get('/api/mcp', (c) => c.json(getResult().mcpServers))
  app.get('/api/plugins', (c) => c.json(getResult().plugins))
  app.get('/api/settings', (c) => c.json(getResult().settings))
  app.get('/api/instructions', (c) => c.json(getResult().instructions))
  app.get('/api/memory', (c) => c.json(getResult().memory))

  return app
}
