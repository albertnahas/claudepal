import { useState } from 'react'
import type { ClaudePlugin } from '../types'
import { SourceBadge, SectionHeader, EmptyState, FilterBar, SourceFilter, Card } from './shared'

function PluginCard({ plugin }: { plugin: ClaudePlugin }) {
  return (
    <Card>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100">{plugin.name}</span>
            <span className="text-xs text-zinc-500 font-mono">v{plugin.version}</span>
            <SourceBadge source={plugin.source} />
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                plugin.enabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-zinc-700/40 text-zinc-500 border border-zinc-700'
              }`}
            >
              {plugin.enabled ? 'enabled' : 'disabled'}
            </span>
          </div>
        </div>

        {plugin.description && (
          <p className="text-sm text-zinc-400 mb-2">{plugin.description}</p>
        )}

        {plugin.path && (
          <p className="text-xs text-zinc-600 font-mono truncate">{plugin.path}</p>
        )}
      </div>
    </Card>
  )
}

export function PluginList({ plugins, globalSearch }: { plugins: ClaudePlugin[]; globalSearch: string }) {
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = plugins.filter((p) => {
    if (sourceFilter && p.source !== sourceFilter) return false
    if (!q) return true
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <SectionHeader title="Plugins" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter plugins…">
        <SourceFilter value={sourceFilter} onChange={setSourceFilter} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState message="No plugins found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <PluginCard key={`${p.source}-${p.name}`} plugin={p} />
          ))}
        </div>
      )}
    </div>
  )
}
