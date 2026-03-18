import { readdir, readFile, realpath } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import type {
  ScanResult,
  SourceLayer,
  ClaudeAgent,
  ClaudeSkill,
  ClaudeRule,
  ClaudeHook,
  McpServer,
  ClaudePlugin,
  ClaudeSettings,
  ClaudeInstruction,
  ClaudeMemory,
} from '../types.js'

const HOME = homedir()
const MANAGED_DIR = '/Library/Application Support/ClaudeCode'
const GLOBAL_DIR = join(HOME, '.claude')

async function safeReaddir(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    return entries.map((e) => e.name)
  } catch {
    return []
  }
}

async function safeReadFile(filePath: string): Promise<string | null> {
  try {
    return await readFile(filePath, 'utf-8')
  } catch {
    return null
  }
}

async function safeReadJson(filePath: string): Promise<Record<string, unknown> | null> {
  const content = await safeReadFile(filePath)
  if (!content) return null
  try {
    return JSON.parse(content) as Record<string, unknown>
  } catch {
    return null
  }
}

async function resolveSymlink(filePath: string): Promise<string> {
  try {
    return await realpath(filePath)
  } catch {
    return filePath
  }
}

async function scanAgentDir(dir: string, source: SourceLayer): Promise<ClaudeAgent[]> {
  if (!existsSync(dir)) return []
  const entries = await readdir(dir, { withFileTypes: true })
  const agents: ClaudeAgent[] = []

  for (const entry of entries) {
    const filePath = join(dir, entry.name)
    const resolvedPath = await resolveSymlink(filePath)

    if (entry.name.endsWith('.md')) {
      const content = await safeReadFile(resolvedPath)
      if (content) {
        agents.push({ name: entry.name.replace(/\.md$/, ''), description: '', content, source, filePath })
      }
    } else if (entry.isDirectory()) {
      const mdPath = join(resolvedPath, 'AGENT.md')
      const content = await safeReadFile(mdPath)
      if (content) {
        agents.push({ name: entry.name, description: '', content, source, filePath })
      }
    }
  }
  return agents
}

async function scanSkillDir(dir: string, source: SourceLayer): Promise<ClaudeSkill[]> {
  if (!existsSync(dir)) return []
  const entries = await readdir(dir, { withFileTypes: true })
  const skills: ClaudeSkill[] = []

  for (const entry of entries) {
    const filePath = join(dir, entry.name)
    const resolvedPath = await resolveSymlink(filePath)

    if (entry.name.endsWith('.md')) {
      const content = await safeReadFile(resolvedPath)
      if (content) {
        skills.push({ name: entry.name.replace(/\.md$/, ''), description: '', content, source, filePath })
      }
    } else {
      // Directory-based skill — look for SKILL.md
      let content: string | null = null
      let skillMdName = 'SKILL.md'
      for (const candidate of ['SKILL.md', 'skill.md']) {
        content = await safeReadFile(join(resolvedPath, candidate))
        if (content) { skillMdName = candidate; break }
      }
      if (content) {
        const dirEntries = await safeReaddir(resolvedPath)
        const supportingFiles = dirEntries
          .filter((f) => f.endsWith('.md') && f !== skillMdName)
          .map((f) => join(resolvedPath, f))
        const scripts = dirEntries
          .filter((f) => f.endsWith('.sh') || f.endsWith('.ts') || f.endsWith('.js'))
          .map((f) => join(resolvedPath, f))
        skills.push({ name: entry.name, description: '', content, supportingFiles, scripts, source, filePath })
      }
    }
  }
  return skills
}

async function scanRuleDir(dir: string, source: SourceLayer): Promise<ClaudeRule[]> {
  if (!existsSync(dir)) return []
  const entries = await readdir(dir, { withFileTypes: true })
  const rules: ClaudeRule[] = []

  for (const entry of entries) {
    if (!entry.name.endsWith('.md')) continue
    const filePath = join(dir, entry.name)
    const content = await safeReadFile(filePath)
    if (content) {
      rules.push({ content, source, filePath })
    }
  }
  return rules
}

async function scanHookDir(dir: string, source: SourceLayer): Promise<ClaudeHook[]> {
  if (!existsSync(dir)) return []
  const entries = await readdir(dir, { withFileTypes: true })
  const hooks: ClaudeHook[] = []

  for (const entry of entries) {
    if (!entry.name.endsWith('.sh')) continue
    const filePath = join(dir, entry.name)
    hooks.push({
      event: 'file',
      type: 'command',
      command: filePath,
      source,
    })
  }
  return hooks
}

function extractHooksFromSettings(settings: Record<string, unknown>, source: SourceLayer): ClaudeHook[] {
  const hooks: ClaudeHook[] = []
  const hooksObj = settings.hooks as Record<string, unknown> | undefined
  if (!hooksObj) return hooks

  for (const [event, matchers] of Object.entries(hooksObj)) {
    if (!Array.isArray(matchers)) continue
    for (const matcher of matchers) {
      if (typeof matcher !== 'object' || matcher === null) continue
      const m = matcher as Record<string, unknown>
      const innerHooks = Array.isArray(m.hooks) ? m.hooks : [m]

      for (const hook of innerHooks) {
        if (typeof hook !== 'object' || hook === null) continue
        const h = hook as Record<string, unknown>
        const type = (h.type as string) || 'command'
        hooks.push({
          event,
          matcher: m.matcher as string | undefined,
          type: type as ClaudeHook['type'],
          command: h.command as string | undefined,
          prompt: h.prompt as string | undefined,
          url: h.url as string | undefined,
          timeout: h.timeout as number | undefined,
          async: h.async as boolean | undefined,
          source,
        })
      }
    }
  }
  return hooks
}

function parseMcpServers(config: Record<string, unknown>, source: SourceLayer): McpServer[] {
  const servers: McpServer[] = []
  const mcpServers = (config.mcpServers ?? config) as Record<string, unknown>

  for (const [name, value] of Object.entries(mcpServers)) {
    if (typeof value !== 'object' || value === null) continue
    const s = value as Record<string, unknown>
    const type: McpServer['type'] = s.url ? ((s.type as McpServer['type']) ?? 'http') : 'stdio'
    servers.push({
      name,
      type,
      url: s.url as string | undefined,
      command: s.command as string | undefined,
      args: s.args as string[] | undefined,
      env: s.env as Record<string, string> | undefined,
      headers: s.headers as Record<string, string> | undefined,
      source,
    })
  }
  return servers
}

function parseInstruction(filePath: string, content: string, source: SourceLayer): ClaudeInstruction {
  const imports = [...content.matchAll(/@([^\s\n]+)/g)].map((m) => m[1])
  return { content, source, filePath, imports }
}

async function scanProjectMemory(projectsDir: string): Promise<ClaudeMemory[]> {
  if (!existsSync(projectsDir)) return []
  const memories: ClaudeMemory[] = []

  const projectDirs = await safeReaddir(projectsDir)
  for (const projectDir of projectDirs) {
    const memoryDir = join(projectsDir, projectDir, 'memory')
    if (!existsSync(memoryDir)) continue
    const files = await safeReaddir(memoryDir)
    for (const file of files) {
      if (!file.endsWith('.md')) continue
      const filePath = join(memoryDir, file)
      const content = await safeReadFile(filePath)
      if (content) {
        memories.push({ name: file.replace(/\.md$/, ''), description: '', type: 'project', content, filePath })
      }
    }
  }
  return memories
}

async function scanPlugins(
  globalDir: string,
  managedSettings: Record<string, unknown> | null,
  globalSettings: Record<string, unknown> | null,
): Promise<ClaudePlugin[]> {
  const plugins: ClaudePlugin[] = []
  const installed = await safeReadJson(join(globalDir, 'plugins', 'installed_plugins.json'))
  if (!installed) return plugins

  const enabledMap: Record<string, boolean> = {}
  const managedEnabled = managedSettings?.enabledPlugins as Record<string, boolean> | undefined
  if (managedEnabled) Object.assign(enabledMap, managedEnabled)
  const globalEnabled = globalSettings?.enabledPlugins as Record<string, boolean> | undefined
  if (globalEnabled) Object.assign(enabledMap, globalEnabled)

  const pluginsMap = installed.plugins as Record<string, unknown[]> | undefined
  if (!pluginsMap) return plugins

  for (const [pluginKey, versions] of Object.entries(pluginsMap)) {
    if (!Array.isArray(versions) || versions.length === 0) continue
    const latest = versions[versions.length - 1] as Record<string, unknown>
    plugins.push({
      name: pluginKey,
      version: (latest.version as string | undefined) ?? 'unknown',
      enabled: enabledMap[pluginKey] ?? true,
      path: latest.installPath as string | undefined,
      source: 'global',
    })
  }
  return plugins
}

function extractSettingsFields(raw: Record<string, unknown>): Omit<ClaudeSettings, 'source' | 'raw'> {
  const perms = raw.permissions as Record<string, unknown> | undefined
  return {
    model: raw.model as string | undefined,
    effortLevel: raw.effortLevel as string | undefined,
    permissions: perms
      ? {
          allow: perms.allow as string[] | undefined,
          deny: perms.deny as string[] | undefined,
          defaultMode: perms.defaultMode as string | undefined,
        }
      : undefined,
    hooks: raw.hooks as Record<string, unknown> | undefined,
    enabledPlugins: raw.enabledPlugins
      ? Object.keys(raw.enabledPlugins as Record<string, boolean>)
      : undefined,
    env: raw.env as Record<string, string> | undefined,
  }
}

export async function scan(cwd: string): Promise<ScanResult> {
  const result: ScanResult = {
    agents: [],
    skills: [],
    rules: [],
    hooks: [],
    mcpServers: [],
    plugins: [],
    settings: [],
    instructions: [],
    memory: [],
    overview: { agents: 0, skills: 0, rules: 0, hooks: 0, mcpServers: 0, plugins: 0, instructions: 0, memoryFiles: 0 },
  }

  // --- Managed layer ---
  const managedClaudeMd = await safeReadFile(join(MANAGED_DIR, 'CLAUDE.md'))
  if (managedClaudeMd) {
    result.instructions.push(parseInstruction(join(MANAGED_DIR, 'CLAUDE.md'), managedClaudeMd, 'managed'))
  }

  const managedSettings = await safeReadJson(join(MANAGED_DIR, 'managed-settings.json'))
  if (managedSettings) {
    result.settings.push({ source: 'managed', raw: managedSettings, ...extractSettingsFields(managedSettings) })
    result.hooks.push(...extractHooksFromSettings(managedSettings, 'managed'))
  }

  const managedMcp = await safeReadJson(join(MANAGED_DIR, 'managed-mcp.json'))
  if (managedMcp) {
    result.mcpServers.push(...parseMcpServers(managedMcp, 'managed'))
  }

  // --- Project layer ---
  const projectDotClaude = join(cwd, '.claude')

  result.agents.push(...(await scanAgentDir(join(projectDotClaude, 'agents'), 'project')))
  result.skills.push(...(await scanSkillDir(join(projectDotClaude, 'skills'), 'project')))
  result.rules.push(...(await scanRuleDir(join(projectDotClaude, 'rules'), 'project')))

  for (const name of ['settings.json', 'settings.local.json']) {
    const s = await safeReadJson(join(projectDotClaude, name))
    if (s) {
      result.settings.push({ source: 'project', raw: s, ...extractSettingsFields(s) })
      result.hooks.push(...extractHooksFromSettings(s, 'project'))
    }
  }

  const projectMcp = await safeReadJson(join(projectDotClaude, '.mcp.json'))
  if (projectMcp) result.mcpServers.push(...parseMcpServers(projectMcp, 'project'))

  for (const mdPath of [join(projectDotClaude, 'CLAUDE.md'), join(cwd, 'CLAUDE.md')]) {
    const content = await safeReadFile(mdPath)
    if (content) result.instructions.push(parseInstruction(mdPath, content, 'project'))
  }

  // --- Global layer ---
  result.agents.push(...(await scanAgentDir(join(GLOBAL_DIR, 'agents'), 'global')))
  result.skills.push(...(await scanSkillDir(join(GLOBAL_DIR, 'skills'), 'global')))
  result.rules.push(...(await scanRuleDir(join(GLOBAL_DIR, 'rules'), 'global')))
  result.hooks.push(...(await scanHookDir(join(GLOBAL_DIR, 'hooks'), 'global')))

  const globalSettings = await safeReadJson(join(GLOBAL_DIR, 'settings.json'))
  if (globalSettings) {
    result.settings.push({ source: 'global', raw: globalSettings, ...extractSettingsFields(globalSettings) })
    result.hooks.push(...extractHooksFromSettings(globalSettings, 'global'))
  }

  const globalMcp = await safeReadJson(join(GLOBAL_DIR, 'mcp.json'))
  if (globalMcp) result.mcpServers.push(...parseMcpServers(globalMcp, 'global'))

  const globalClaudeMd = await safeReadFile(join(GLOBAL_DIR, 'CLAUDE.md'))
  if (globalClaudeMd) {
    result.instructions.push(parseInstruction(join(GLOBAL_DIR, 'CLAUDE.md'), globalClaudeMd, 'global'))
  }

  result.plugins.push(...(await scanPlugins(GLOBAL_DIR, managedSettings, globalSettings)))
  result.memory.push(...(await scanProjectMemory(join(GLOBAL_DIR, 'projects'))))

  result.overview = {
    agents: result.agents.length,
    skills: result.skills.length,
    rules: result.rules.length,
    hooks: result.hooks.length,
    mcpServers: result.mcpServers.length,
    plugins: result.plugins.length,
    instructions: result.instructions.length,
    memoryFiles: result.memory.length,
  }

  return result
}
