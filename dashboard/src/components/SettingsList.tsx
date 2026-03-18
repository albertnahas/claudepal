import { useState } from 'react'
import type { ClaudeSettings } from '../types'
import { SourceBadge, SectionHeader, EmptyState } from './shared'

function maskEnvValues(env: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(env).map(([k, v]) => [k, v.length > 8 ? v.slice(0, 4) + '••••' + v.slice(-4) : '••••••••'])
  )
}

function SettingsTab({ settings }: { settings: ClaudeSettings }) {
  const display = {
    ...settings.raw,
    ...(settings.env ? { env: maskEnvValues(settings.env) } : {}),
  }
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <SourceBadge source={settings.source} />
        {settings.model && (
          <span className="text-xs text-zinc-400 font-mono">model: {settings.model}</span>
        )}
      </div>
      <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed overflow-auto max-h-96 p-4 bg-zinc-900/50 rounded border border-zinc-700/40">
        {JSON.stringify(display, null, 2)}
      </pre>
    </div>
  )
}

export function SettingsList({ settings, globalSearch }: { settings: ClaudeSettings[]; globalSearch: string }) {
  const [activeIdx, setActiveIdx] = useState(0)

  const filtered = globalSearch
    ? settings.filter((s) =>
        s.source.toLowerCase().includes(globalSearch.toLowerCase()) ||
        JSON.stringify(s.raw).toLowerCase().includes(globalSearch.toLowerCase())
      )
    : settings

  if (filtered.length === 0) {
    return (
      <div>
        <SectionHeader title="Settings" />
        <EmptyState message="No settings found" />
      </div>
    )
  }

  const current = filtered[Math.min(activeIdx, filtered.length - 1)]

  return (
    <div>
      <SectionHeader title="Settings" count={filtered.length} />
      <div className="flex gap-1 mb-4 flex-wrap">
        {filtered.map((s, i) => (
          <button
            key={i}
            onClick={() => setActiveIdx(i)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              i === Math.min(activeIdx, filtered.length - 1)
                ? 'bg-zinc-700 text-zinc-100'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-700'
            }`}
          >
            {s.source}
          </button>
        ))}
      </div>
      <SettingsTab settings={current} />
    </div>
  )
}
