import { useState } from 'react'
import type { McpServer } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, SourceFilter, Card } from './shared'

function TypeBadge({ type }: { type: McpServer['type'] }) {
  const styles: Record<string, string> = {
    http: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
    stdio: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    sse: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    ws: 'bg-violet-500/20 text-violet-300 border border-violet-500/30',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[type] ?? 'bg-zinc-700 text-zinc-300'}`}>
      {type}
    </span>
  )
}

function maskValue(value: string): string {
  if (value.length <= 8) return '••••••••'
  return value.slice(0, 4) + '••••' + value.slice(-4)
}

function McpCard({ server }: { server: McpServer }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100">{server.name}</span>
            <TypeBadge type={server.type} />
            <SourceBadge source={server.source} />
          </div>
          <span className="text-zinc-500 text-xs shrink-0">{expanded ? '▲' : '▼'}</span>
        </div>

        {server.url && (
          <p className="text-xs text-zinc-400 font-mono truncate">{server.url}</p>
        )}
        {server.command && (
          <p className="text-xs text-zinc-400 font-mono truncate">{server.command}</p>
        )}
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60 px-4 py-3 space-y-3" onClick={(e) => e.stopPropagation()}>
          {server.args && server.args.length > 0 && (
            <div>
              <p className="text-xs text-zinc-500 mb-1">args</p>
              <div className="flex flex-wrap gap-1">
                {server.args.map((a, i) => <Chip key={i} label={a} variant="muted" />)}
              </div>
            </div>
          )}
          {server.env && Object.keys(server.env).length > 0 && (
            <div>
              <p className="text-xs text-zinc-500 mb-1">env</p>
              <div className="space-y-1">
                {Object.entries(server.env).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-zinc-400">{k}</span>
                    <span className="text-zinc-500">=</span>
                    <span className="text-zinc-500">{maskValue(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {server.headers && Object.keys(server.headers).length > 0 && (
            <div>
              <p className="text-xs text-zinc-500 mb-1">headers</p>
              <div className="space-y-1">
                {Object.entries(server.headers).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-zinc-400">{k}</span>
                    <span className="text-zinc-500">:</span>
                    <span className="text-zinc-300">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

export function McpList({ mcpServers, globalSearch }: { mcpServers: McpServer[]; globalSearch: string }) {
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = mcpServers.filter((s) => {
    if (sourceFilter && s.source !== sourceFilter) return false
    if (!q) return true
    return (
      s.name.toLowerCase().includes(q) ||
      s.type.toLowerCase().includes(q) ||
      (s.url ?? '').toLowerCase().includes(q) ||
      (s.command ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <SectionHeader title="MCP Servers" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter MCP servers…">
        <SourceFilter value={sourceFilter} onChange={setSourceFilter} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState message="No MCP servers found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <McpCard key={`${s.source}-${s.name}`} server={s} />
          ))}
        </div>
      )}
    </div>
  )
}
