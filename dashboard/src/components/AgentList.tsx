import { useState } from 'react'
import type { ClaudeAgent } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, SourceFilter, Card, MarkdownContent, OpenViewerButton } from './shared'
import type { ViewerPayload } from './MarkdownViewer'

function AgentCard({ agent, onOpenViewer }: { agent: ClaudeAgent; onOpenViewer: (p: ViewerPayload) => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100">{agent.name}</span>
            <SourceBadge source={agent.source} />
            {agent.model && (
              <Chip label={agent.model} variant="muted" />
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <OpenViewerButton onClick={() => onOpenViewer({
              title: agent.name, content: agent.content, filePath: agent.filePath, source: agent.source,
              metadata: {
                ...(agent.description && { description: agent.description }),
                ...(agent.model && { model: agent.model }),
                ...(agent.tools?.length && { tools: agent.tools }),
                ...(agent.disallowedTools?.length && { disallowedTools: agent.disallowedTools }),
                ...(agent.permissionMode && { permissionMode: agent.permissionMode }),
                ...(agent.maxTurns !== undefined && { maxTurns: agent.maxTurns }),
                ...(agent.memory && { memory: agent.memory }),
                ...(agent.isolation && { isolation: agent.isolation }),
                ...(agent.background && { background: agent.background }),
                ...(agent.skills?.length && { skills: agent.skills }),
                ...(agent.mcpServers?.length && { mcpServers: agent.mcpServers }),
                ...(agent.hooks && Object.keys(agent.hooks).length && { hooks: agent.hooks }),
              },
            })} />
            <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>

        {agent.description && (
          <p className="text-sm text-zinc-400 mb-3 line-clamp-2">{agent.description}</p>
        )}

        {agent.tools && agent.tools.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {agent.tools.slice(0, 6).map((t) => (
              <Chip key={t} label={t} variant="muted" />
            ))}
            {agent.tools.length > 6 && (
              <Chip label={`+${agent.tools.length - 6}`} variant="muted" />
            )}
          </div>
        )}

        <p className="text-xs text-zinc-600 font-mono truncate">{agent.filePath}</p>
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60" onClick={(e) => e.stopPropagation()}>
          {/* Frontmatter fields */}
          <div className="px-4 py-3 grid grid-cols-2 gap-2 text-xs border-b border-zinc-700/40">
            {agent.maxTurns !== undefined && (
              <div><span className="text-zinc-500">maxTurns</span> <span className="text-zinc-300 font-mono">{agent.maxTurns}</span></div>
            )}
            {agent.permissionMode && (
              <div><span className="text-zinc-500">permissionMode</span> <span className="text-zinc-300 font-mono">{agent.permissionMode}</span></div>
            )}
            {agent.skills && agent.skills.length > 0 && (
              <div className="col-span-2"><span className="text-zinc-500">skills</span> <span className="text-zinc-300">{agent.skills.join(', ')}</span></div>
            )}
            {agent.disallowedTools && agent.disallowedTools.length > 0 && (
              <div className="col-span-2"><span className="text-zinc-500">disallowedTools</span> <span className="text-zinc-300">{agent.disallowedTools.join(', ')}</span></div>
            )}
          </div>
          <MarkdownContent content={agent.content} />
        </div>
      )}
    </Card>
  )
}

export function AgentList({ agents, globalSearch, onOpenViewer }: { agents: ClaudeAgent[]; globalSearch: string; onOpenViewer: (p: ViewerPayload) => void }) {
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = agents.filter((a) => {
    if (sourceFilter && a.source !== sourceFilter) return false
    if (!q) return true
    return (
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <SectionHeader title="Agents" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter agents…">
        <SourceFilter value={sourceFilter} onChange={setSourceFilter} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState message="No agents found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <AgentCard key={a.filePath} agent={a} onOpenViewer={onOpenViewer} />
          ))}
        </div>
      )}
    </div>
  )
}
