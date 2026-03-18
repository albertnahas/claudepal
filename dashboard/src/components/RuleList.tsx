import { useState } from 'react'
import type { ClaudeRule } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, Card, MarkdownContent, OpenViewerButton } from './shared'
import type { ViewerPayload } from './MarkdownViewer'

function RuleCard({ rule, onOpenViewer }: { rule: ClaudeRule; onOpenViewer: (p: ViewerPayload) => void }) {
  const [expanded, setExpanded] = useState(false)
  const preview = rule.content.slice(0, 120).replace(/\n/g, ' ')

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100 font-mono text-sm">
              {rule.domain ?? rule.filePath.split('/').slice(-2).join('/')}
            </span>
            <SourceBadge source={rule.source} />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <OpenViewerButton onClick={() => onOpenViewer({
              title: rule.domain ?? rule.filePath.split('/').pop() ?? 'Rule', content: rule.content, filePath: rule.filePath, source: rule.source,
              metadata: {
                ...(rule.paths?.length && { paths: rule.paths }),
                ...(rule.domain && { domain: rule.domain }),
              },
            })} />
            <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>

        {rule.paths && rule.paths.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {rule.paths.map((p) => (
              <Chip key={p} label={p} variant="muted" />
            ))}
          </div>
        )}

        {!expanded && (
          <p className="text-xs text-zinc-500 line-clamp-2">{preview}{rule.content.length > 120 ? '…' : ''}</p>
        )}

        <p className="text-xs text-zinc-600 font-mono truncate mt-2">{rule.filePath}</p>
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60" onClick={(e) => e.stopPropagation()}>
          <MarkdownContent content={rule.content} />
        </div>
      )}
    </Card>
  )
}

export function RuleList({ rules, globalSearch, onOpenViewer }: { rules: ClaudeRule[]; globalSearch: string; onOpenViewer: (p: ViewerPayload) => void }) {
  const [search, setSearch] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = rules.filter((r) => {
    if (!q) return true
    return (
      (r.domain ?? '').toLowerCase().includes(q) ||
      r.filePath.toLowerCase().includes(q) ||
      r.content.toLowerCase().includes(q) ||
      r.paths?.some((p) => p.toLowerCase().includes(q))
    )
  })

  // Group by domain
  const grouped = filtered.reduce<Record<string, ClaudeRule[]>>((acc, r) => {
    const key = r.domain ?? 'Other'
    ;(acc[key] ??= []).push(r)
    return acc
  }, {})

  return (
    <div>
      <SectionHeader title="Rules" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter rules…" />
      {filtered.length === 0 ? (
        <EmptyState message="No rules found" />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([domain, items]) => (
            <div key={domain}>
              <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-2">{domain}</h3>
              <div className="space-y-3">
                {items.map((r) => (
                  <RuleCard key={r.filePath} rule={r} onOpenViewer={onOpenViewer} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
