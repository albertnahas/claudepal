import { useState } from 'react'
import type { OverviewStats } from '../types'

export type Section =
  | 'overview'
  | 'agents'
  | 'skills'
  | 'rules'
  | 'hooks'
  | 'mcp'
  | 'plugins'
  | 'settings'
  | 'instructions'
  | 'memory'

const NAV_ITEMS: { id: Section; label: string; icon: string; key: keyof OverviewStats | null }[] = [
  { id: 'overview', label: 'Overview', icon: '◈', key: null },
  { id: 'agents', label: 'Agents', icon: '◎', key: 'agents' },
  { id: 'skills', label: 'Skills', icon: '◆', key: 'skills' },
  { id: 'rules', label: 'Rules', icon: '◉', key: 'rules' },
  { id: 'hooks', label: 'Hooks', icon: '◇', key: 'hooks' },
  { id: 'mcp', label: 'MCP Servers', icon: '⬡', key: 'mcpServers' },
  { id: 'plugins', label: 'Plugins', icon: '⬢', key: 'plugins' },
  { id: 'settings', label: 'Settings', icon: '◧', key: null },
  { id: 'instructions', label: 'Instructions', icon: '◫', key: 'instructions' },
  { id: 'memory', label: 'Memory', icon: '◬', key: 'memoryFiles' },
]

export function Layout({
  section,
  onSection,
  overview,
  darkMode,
  onDarkMode,
  search,
  onSearch,
  connected,
  projectOnly,
  onProjectOnly,
  children,
}: {
  section: Section
  onSection: (s: Section) => void
  overview: OverviewStats | null
  darkMode: boolean
  onDarkMode: (v: boolean) => void
  search: string
  onSearch: (v: string) => void
  connected: boolean
  projectOnly: boolean
  onProjectOnly: (v: boolean) => void
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-zinc-950 text-zinc-100' : 'bg-white text-zinc-900'}`}>
      {/* Header */}
      <header className="sticky top-0 z-40 h-14 flex items-center gap-4 px-4 bg-zinc-900/95 dark:bg-zinc-950/95 backdrop-blur border-b border-zinc-800 shadow-sm">
        <button
          className="md:hidden p-1.5 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <div className="flex items-center gap-2 mr-4">
          <span className="text-lg font-bold text-zinc-100 tracking-tight">ClaudePal</span>
          <span
            className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-zinc-600'}`}
            title={connected ? 'Connected' : 'Disconnected'}
          />
        </div>
        <div className="flex-1 max-w-md">
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search everything…"
            className="w-full px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer select-none" title="Show only current project's .claude/ files">
            <span className="text-xs text-zinc-400 hidden sm:inline">Project only</span>
            <button
              role="switch"
              aria-checked={projectOnly}
              onClick={() => onProjectOnly(!projectOnly)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                projectOnly ? 'bg-blue-500' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                  projectOnly ? 'translate-x-[18px]' : 'translate-x-[3px]'
                }`}
              />
            </button>
          </label>
          <button
            onClick={() => onDarkMode(!darkMode)}
            className="px-3 py-1.5 rounded text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 border border-zinc-700"
          >
            {darkMode ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar overlay on mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed md:static inset-y-0 left-0 z-30 w-56 flex flex-col bg-zinc-900 dark:bg-zinc-950 border-r border-zinc-800 transition-transform md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } md:flex`}
        >
          <nav className="flex-1 overflow-y-auto py-4 px-2 mt-14 md:mt-0">
            {NAV_ITEMS.map((item) => {
              const count = item.key && overview ? overview[item.key] : null
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSection(item.id)
                    setSidebarOpen(false)
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm mb-0.5 transition-colors ${
                    active
                      ? 'bg-zinc-700 text-zinc-100 font-medium'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="opacity-60 font-mono text-xs">{item.icon}</span>
                    {item.label}
                  </span>
                  {count !== null && count !== undefined && count > 0 && (
                    <span className="text-xs bg-zinc-700 text-zinc-300 rounded px-1.5 py-0.5 tabular-nums">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-zinc-950">
          <div className="max-w-5xl mx-auto px-6 py-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
