import { useState } from 'react'
import type { ClaudeMemory } from '../types'
import { Chip, SectionHeader, EmptyState, FilterBar, Card, MarkdownContent, OpenViewerButton } from './shared'
import type { ViewerPayload } from './MarkdownViewer'

function MemoryCard({ memory, onOpenViewer }: { memory: ClaudeMemory; onOpenViewer: (p: ViewerPayload) => void }) {
  const [expanded, setExpanded] = useState(false)
  const preview = memory.content.slice(0, 150).replace(/\n/g, ' ')
  const shortPath = memory.filePath.replace(/^\/Users\/[^/]+/, '~')

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100">{memory.name}</span>
            {memory.type && <Chip label={memory.type} variant="muted" />}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <OpenViewerButton onClick={() => onOpenViewer({
              title: memory.name, content: memory.content, filePath: memory.filePath,
              metadata: {
                ...(memory.name && { name: memory.name }),
                ...(memory.description && { description: memory.description }),
                ...(memory.type && { type: memory.type }),
              },
            })} />
            <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>

        {memory.description && (
          <p className="text-sm text-zinc-400 mb-2 line-clamp-1">{memory.description}</p>
        )}

        {!expanded && (
          <p className="text-xs text-zinc-500 line-clamp-2">
            {preview}{memory.content.length > 150 ? '…' : ''}
          </p>
        )}

        <p className="text-xs text-zinc-600 font-mono truncate mt-2">{shortPath}</p>
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60" onClick={(e) => e.stopPropagation()}>
          <MarkdownContent content={memory.content} />
        </div>
      )}
    </Card>
  )
}

export function MemoryList({ memories, globalSearch, onOpenViewer }: { memories: ClaudeMemory[]; globalSearch: string; onOpenViewer: (p: ViewerPayload) => void }) {
  const [search, setSearch] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = memories.filter((m) => {
    if (!q) return true
    return (
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.content.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <SectionHeader title="Memory Files" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter memory files…" />
      {filtered.length === 0 ? (
        <EmptyState message="No memory files found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <MemoryCard key={m.filePath} memory={m} onOpenViewer={onOpenViewer} />
          ))}
        </div>
      )}
    </div>
  )
}
