import { useState } from 'react'
import type { ClaudeInstruction } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, SourceFilter, Card, MarkdownContent, OpenViewerButton } from './shared'
import type { ViewerPayload } from './MarkdownViewer'

function InstructionCard({ instruction, onOpenViewer }: { instruction: ClaudeInstruction; onOpenViewer: (p: ViewerPayload) => void }) {
  const [expanded, setExpanded] = useState(false)
  const preview = instruction.content.slice(0, 200).replace(/\n/g, ' ')
  const shortPath = instruction.filePath.replace(/^\/Users\/[^/]+/, '~')

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-semibold text-zinc-100">{shortPath}</span>
            <SourceBadge source={instruction.source} />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <OpenViewerButton onClick={() => onOpenViewer({
              title: shortPath, content: instruction.content, filePath: instruction.filePath, source: instruction.source,
              metadata: {
                ...(instruction.imports?.length && { imports: instruction.imports }),
              },
            })} />
            <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>

        {instruction.imports && instruction.imports.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {instruction.imports.map((imp) => (
              <Chip key={imp} label={`@${imp}`} variant="muted" />
            ))}
          </div>
        )}

        {!expanded && (
          <p className="text-xs text-zinc-500 line-clamp-3">
            {preview}{instruction.content.length > 200 ? '…' : ''}
          </p>
        )}
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60" onClick={(e) => e.stopPropagation()}>
          <MarkdownContent content={instruction.content} />
        </div>
      )}
    </Card>
  )
}

const SOURCE_ORDER: Record<string, number> = { managed: 0, project: 1, global: 2 }

export function InstructionsList({
  instructions,
  globalSearch,
  onOpenViewer,
}: {
  instructions: ClaudeInstruction[]
  globalSearch: string
  onOpenViewer: (p: ViewerPayload) => void
}) {
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const sorted = [...instructions].sort(
    (a, b) => (SOURCE_ORDER[a.source] ?? 3) - (SOURCE_ORDER[b.source] ?? 3)
  )
  const filtered = sorted.filter((i) => {
    if (sourceFilter && i.source !== sourceFilter) return false
    if (!q) return true
    return (
      i.filePath.toLowerCase().includes(q) ||
      i.content.toLowerCase().includes(q) ||
      i.imports?.some((imp) => imp.toLowerCase().includes(q))
    )
  })

  return (
    <div>
      <SectionHeader title="Instructions" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter instructions…">
        <SourceFilter value={sourceFilter} onChange={setSourceFilter} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState message="No instructions found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((i) => (
            <InstructionCard key={`${i.source}-${i.filePath}`} instruction={i} onOpenViewer={onOpenViewer} />
          ))}
        </div>
      )}
    </div>
  )
}
