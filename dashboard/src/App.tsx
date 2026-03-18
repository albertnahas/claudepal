import { useState, useCallback } from 'react'
import type { ScanResult } from './types'
import { Layout, type Section } from './components/Layout'
import { Overview } from './components/Overview'
import { AgentList } from './components/AgentList'
import { SkillList } from './components/SkillList'
import { RuleList } from './components/RuleList'
import { HookList } from './components/HookList'
import { McpList } from './components/McpList'
import { PluginList } from './components/PluginList'
import { SettingsList } from './components/SettingsList'
import { InstructionsList } from './components/InstructionsList'
import { MemoryList } from './components/MemoryList'
import { MarkdownViewer, type ViewerPayload } from './components/MarkdownViewer'
import { useWebSocket } from './hooks/useWebSocket'
import { useApi } from './hooks/useApi'


function filterToProject(data: ScanResult): ScanResult {
  const byProject = <T extends { source: string }>(items: T[]) => items.filter((i) => i.source === 'project')
  const agents = byProject(data.agents)
  const skills = byProject(data.skills)
  const rules = byProject(data.rules)
  const hooks = byProject(data.hooks)
  const mcpServers = byProject(data.mcpServers)
  const plugins = byProject(data.plugins)
  const settings = byProject(data.settings)
  const instructions = byProject(data.instructions)
  return {
    agents, skills, rules, hooks, mcpServers, plugins, settings, instructions,
    memory: data.memory, // memory is always project-scoped
    overview: {
      agents: agents.length, skills: skills.length, rules: rules.length,
      hooks: hooks.length, mcpServers: mcpServers.length, plugins: plugins.length,
      instructions: instructions.length, memoryFiles: data.memory.length,
    },
  }
}

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4 font-mono text-zinc-600">◈</div>
        <p className="text-zinc-400 text-sm">Loading ClaudePal…</p>
      </div>
    </div>
  )
}

function ErrorScreen({ error }: { error: string }) {
  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center">
      <div className="text-center max-w-sm">
        <div className="text-4xl mb-4 font-mono text-red-500">✕</div>
        <p className="text-zinc-300 text-sm mb-2">Failed to load configuration</p>
        <p className="text-zinc-500 text-xs font-mono">{error}</p>
      </div>
    </div>
  )
}

export default function App() {
  const [section, setSection] = useState<Section>('overview')
  const [search, setSearch] = useState('')
  const [darkMode, setDarkMode] = useState(true)
  const [projectOnly, setProjectOnly] = useState(false)
  const [viewer, setViewer] = useState<ViewerPayload | null>(null)

  const { connected, lastMessage } = useWebSocket()
  const { data, loading, error } = useApi(lastMessage)

  const openViewer = useCallback((payload: ViewerPayload) => setViewer(payload), [])
  const closeViewer = useCallback(() => setViewer(null), [])

  if (loading) return <LoadingScreen />
  if (error) return <ErrorScreen error={error} />
  if (!data) return <LoadingScreen />

  const filtered = projectOnly ? filterToProject(data) : data

  const renderSection = () => {
    switch (section) {
      case 'overview':
        return <Overview data={filtered} onSection={setSection} />
      case 'agents':
        return <AgentList agents={filtered.agents} globalSearch={search} onOpenViewer={openViewer} />
      case 'skills':
        return <SkillList skills={filtered.skills} globalSearch={search} onOpenViewer={openViewer} />
      case 'rules':
        return <RuleList rules={filtered.rules} globalSearch={search} onOpenViewer={openViewer} />
      case 'hooks':
        return <HookList hooks={filtered.hooks} globalSearch={search} />
      case 'mcp':
        return <McpList mcpServers={filtered.mcpServers} globalSearch={search} />
      case 'plugins':
        return <PluginList plugins={filtered.plugins} globalSearch={search} />
      case 'settings':
        return <SettingsList settings={filtered.settings} globalSearch={search} />
      case 'instructions':
        return <InstructionsList instructions={filtered.instructions} globalSearch={search} onOpenViewer={openViewer} />
      case 'memory':
        return <MemoryList memories={filtered.memory} globalSearch={search} onOpenViewer={openViewer} />
    }
  }

  return (
    <>
      <Layout
        section={section}
        onSection={setSection}
        overview={filtered.overview}
        darkMode={darkMode}
        onDarkMode={setDarkMode}
        search={search}
        onSearch={setSearch}
        connected={connected}
        projectOnly={projectOnly}
        onProjectOnly={setProjectOnly}
      >
        {renderSection()}
      </Layout>
      {viewer && <MarkdownViewer payload={viewer} onClose={closeViewer} />}
    </>
  )
}
