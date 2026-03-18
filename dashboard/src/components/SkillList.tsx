import { useState } from 'react'
import type { ClaudeSkill } from '../types'
import { SourceBadge, Chip, SectionHeader, EmptyState, FilterBar, SourceFilter, Card, MarkdownContent, OpenViewerButton } from './shared'
import type { ViewerPayload } from './MarkdownViewer'

function SkillCard({ skill, onOpenViewer }: { skill: ClaudeSkill; onOpenViewer: (p: ViewerPayload) => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card onClick={() => setExpanded((v) => !v)}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-zinc-100">{skill.name}</span>
            <SourceBadge source={skill.source} />
            {skill.userInvocable && <Chip label="user-invocable" variant="muted" />}
            {skill.disableModelInvocation && <Chip label="no-model" variant="muted" />}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <OpenViewerButton onClick={() => onOpenViewer({
              title: skill.name, content: skill.content, filePath: skill.filePath, source: skill.source,
              metadata: {
                ...(skill.description && { description: skill.description }),
                ...(skill.argumentHint && { 'argument-hint': skill.argumentHint }),
                ...(skill.allowedTools?.length && { 'allowed-tools': skill.allowedTools }),
                ...(skill.model && { model: skill.model }),
                ...(skill.context && { context: skill.context }),
                ...(skill.agent && { agent: skill.agent }),
                ...(skill.userInvocable !== undefined && { 'user-invocable': skill.userInvocable }),
                ...(skill.disableModelInvocation !== undefined && { 'disable-model-invocation': skill.disableModelInvocation }),
                ...(skill.supportingFiles?.length && { supportingFiles: skill.supportingFiles }),
                ...(skill.scripts?.length && { scripts: skill.scripts }),
                ...(skill.hooks && Object.keys(skill.hooks).length && { hooks: skill.hooks }),
              },
            })} />
            <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>
          </div>
        </div>

        {skill.description && (
          <p className="text-sm text-zinc-400 mb-2 line-clamp-2">{skill.description}</p>
        )}

        {skill.argumentHint && (
          <p className="text-xs text-zinc-500 font-mono mb-2">args: {skill.argumentHint}</p>
        )}

        {skill.allowedTools && skill.allowedTools.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {skill.allowedTools.slice(0, 5).map((t) => (
              <Chip key={t} label={t} variant="muted" />
            ))}
            {skill.allowedTools.length > 5 && (
              <Chip label={`+${skill.allowedTools.length - 5}`} variant="muted" />
            )}
          </div>
        )}

        <p className="text-xs text-zinc-600 font-mono truncate">{skill.filePath}</p>
      </div>

      {expanded && (
        <div className="border-t border-zinc-700/60" onClick={(e) => e.stopPropagation()}>
          {(skill.supportingFiles?.length || skill.scripts?.length) ? (
            <div className="px-4 py-3 grid grid-cols-1 gap-2 text-xs border-b border-zinc-700/40">
              {skill.supportingFiles && skill.supportingFiles.length > 0 && (
                <div>
                  <span className="text-zinc-500">supportingFiles: </span>
                  <span className="text-zinc-300 font-mono">{skill.supportingFiles.join(', ')}</span>
                </div>
              )}
              {skill.scripts && skill.scripts.length > 0 && (
                <div>
                  <span className="text-zinc-500">scripts: </span>
                  <span className="text-zinc-300 font-mono">{skill.scripts.join(', ')}</span>
                </div>
              )}
            </div>
          ) : null}
          <MarkdownContent content={skill.content} />
        </div>
      )}
    </Card>
  )
}

export function SkillList({ skills, globalSearch, onOpenViewer }: { skills: ClaudeSkill[]; globalSearch: string; onOpenViewer: (p: ViewerPayload) => void }) {
  const [search, setSearch] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const q = (globalSearch || search).toLowerCase()
  const filtered = skills.filter((s) => {
    if (sourceFilter && s.source !== sourceFilter) return false
    if (!q) return true
    return (
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.content.toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <SectionHeader title="Skills" count={filtered.length} />
      <FilterBar value={search} onChange={setSearch} placeholder="Filter skills…">
        <SourceFilter value={sourceFilter} onChange={setSourceFilter} />
      </FilterBar>
      {filtered.length === 0 ? (
        <EmptyState message="No skills found" />
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <SkillCard key={s.filePath} skill={s} onOpenViewer={onOpenViewer} />
          ))}
        </div>
      )}
    </div>
  )
}
