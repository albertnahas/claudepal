import { useState } from 'react'
import type { ClaudeHook } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, Card } from './shared'

function TypeBadge({ type }: { type: ClaudeHook['type'] }) {
  const styles: Record<string, string> = {
    command: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    prompt: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30',
    agent: 'bg-violet-500/20 text-violet-300 border border-violet-500/30',
    http: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[type] ?? 'bg-zinc-700 text-zinc-300'}`}>
      {type}
    </span>
  )
}

function HookCard({ hook }: { hook: ClaudeHook }) {
  const [expanded, setExpanded] = useState(false)
  const preview = hook.command ?? hook.prompt ?? hook.url ?? ''

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <TypeBadge type={hook.type} />
            <SourceBadge source={hook.source} />
            {hook.async && <Chip label="async" variant="muted" />}
          </div>
          <span className="text-zinc-500 text-xs shrink-0">{expanded ? '▲' : '▼'}</span>
        </div>

        {hook.matcher && (
          <p className="text-xs text-zinc-400 font-mono mb-2">matcher: {hook.matcher}</p>
        )}

        <p className="text-xs text-zinc-500 font-mono truncate">{preview.slice(0, 100)}{preview.length > 100 ? '…' : ''}</p>
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60 px-4 py-3 space-y-2" onClick={(e) => e.stopPropagation()}>
          {hook.command && (
            <div>
              <span className="text-xs text-zinc-500">command: </span>
              <pre className="text-xs text-zinc-200 font-mono whitespace-pre-wrap mt-1 bg-zinc-900/50 rounded p-2">{hook.command}</pre>
            </div>
          )}
          {hook.prompt && (
            <div>
              <span className="text-xs text-zinc-500">prompt: </span>
              <p className="text-xs text-zinc-300 mt-1">{hook.prompt}</p>
            </div>
          )}
          {hook.url && (
            <div>
              <span className="text-xs text-zinc-500">url: </span>
              <span className="text-xs text-zinc-300 font-mono">{hook.url}</span>
            </div>
          )}
          {hook.timeout !== undefined && (
            <p className="text-xs text-zinc-500">timeout: {hook.timeout}ms</p>
          )}
        </div>
      )}
    </Card>
  )
}

export function HookList({ hooks, globalSearch }: { hooks: ClaudeHook[]; globalSearch: string }) {
  const [search, setSearch] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = hooks.filter((h) => {
    if (!q) return true
    return (
      h.event.toLowerCase().includes(q) ||
      h.type.toLowerCase().includes(q) ||
      (h.matcher ?? '').toLowerCase().includes(q) ||
      (h.command ?? '').toLowerCase().includes(q) ||
      (h.prompt ?? '').toLowerCase().includes(q)
    )
  })

  // Group by event
  const grouped = filtered.reduce<Record<string, ClaudeHook[]>>((acc, h) => {
    ;(acc[h.event] ??= []).push(h)
    return acc
  }, {})

  return (
    <div>
      <SectionHeader title="Hooks" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter hooks…" />
      {filtered.length === 0 ? (
        <EmptyState message="No hooks found" />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([event, items]) => (
            <div key={event}>
              <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2 font-mono">{event}</h3>
              <div className="space-y-3">
                {items.map((h, i) => (
                  <HookCard key={`${h.event}-${i}`} hook={h} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
