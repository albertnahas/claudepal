import type { ScanResult } from '../types'
import type { Section } from './Layout'

const STAT_CARDS: {
  key: keyof ScanResult['overview']
  label: string
  icon: string
  section: Section
  color: string
}[] = [
  { key: 'agents', label: 'Agents', icon: '◎', section: 'agents', color: 'text-violet-400' },
  { key: 'skills', label: 'Skills', icon: '◆', section: 'skills', color: 'text-blue-400' },
  { key: 'rules', label: 'Rules', icon: '◉', section: 'rules', color: 'text-amber-400' },
  { key: 'hooks', label: 'Hooks', icon: '◇', section: 'hooks', color: 'text-rose-400' },
  { key: 'mcpServers', label: 'MCP Servers', icon: '⬡', section: 'mcp', color: 'text-cyan-400' },
  { key: 'plugins', label: 'Plugins', icon: '⬢', section: 'plugins', color: 'text-emerald-400' },
  { key: 'instructions', label: 'Instructions', icon: '◫', section: 'instructions', color: 'text-indigo-400' },
  { key: 'memoryFiles', label: 'Memory Files', icon: '◬', section: 'memory', color: 'text-teal-400' },
]

function layerCounts<T extends { source: string }>(items: T[]) {
  return items.reduce(
    (acc, item) => {
      acc[item.source as 'managed' | 'project' | 'global'] =
        (acc[item.source as 'managed' | 'project' | 'global'] ?? 0) + 1
      return acc
    },
    { managed: 0, project: 0, global: 0 } as Record<'managed' | 'project' | 'global', number>,
  )
}

export function Overview({
  data,
  onSection,
}: {
  data: ScanResult
  onSection: (s: Section) => void
}) {
  const allItems = [
    ...data.agents,
    ...data.skills,
    ...data.hooks,
    ...data.mcpServers,
    ...data.plugins,
    ...data.instructions,
  ]
  const counts = layerCounts(allItems)
  const total = allItems.length || 1

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-zinc-100 mb-1">Overview</h2>
        <p className="text-sm text-zinc-400">
          Claude Code configuration across all source layers
        </p>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
        {STAT_CARDS.map((card) => (
          <button
            key={card.key}
            onClick={() => onSection(card.section)}
            className="text-left bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 hover:border-zinc-500 rounded-lg p-4 transition-colors group"
          >
            <div className={`text-2xl mb-2 font-mono ${card.color}`}>{card.icon}</div>
            <div className="text-2xl font-bold text-zinc-100 tabular-nums">
              {data.overview[card.key]}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">{card.label}</div>
          </button>
        ))}
      </div>

      {/* Source distribution */}
      <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-5 mb-6">
        <h3 className="text-sm font-medium text-zinc-300 mb-4">Source layer distribution</h3>
        <div className="space-y-3">
          {(
            [
              ['managed', 'bg-purple-500', 'Managed'],
              ['project', 'bg-blue-500', 'Project'],
              ['global', 'bg-emerald-500', 'Global'],
            ] as const
          ).map(([layer, barColor, label]) => {
            const n = counts[layer]
            const pct = Math.round((n / total) * 100)
            return (
              <div key={layer}>
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>{label}</span>
                  <span className="tabular-nums">{n}</span>
                </div>
                <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barColor} rounded-full`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
