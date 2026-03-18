export type SourceLayer = 'managed' | 'project' | 'global'

export interface ClaudeAgent {
  name: string
  description: string
  tools?: string[]
  disallowedTools?: string[]
  model?: string
  permissionMode?: string
  maxTurns?: number
  memory?: string
  background?: string
  isolation?: string
  hooks?: Record<string, unknown>
  mcpServers?: string[]
  skills?: string[]
  content: string
  source: SourceLayer
  filePath: string
}

export interface ClaudeSkill {
  name: string
  description: string
  argumentHint?: string
  disableModelInvocation?: boolean
  userInvocable?: boolean
  allowedTools?: string[]
  model?: string
  context?: string
  agent?: string
  hooks?: Record<string, unknown>
  content: string
  supportingFiles?: string[]
  scripts?: string[]
  source: SourceLayer
  filePath: string
}

export interface ClaudeRule {
  paths?: string[]
  content: string
  source: SourceLayer
  filePath: string
  domain?: string
}

export interface ClaudeHook {
  event: string
  matcher?: string
  type: 'command' | 'prompt' | 'agent' | 'http'
  command?: string
  prompt?: string
  url?: string
  timeout?: number
  async?: boolean
  source: SourceLayer
}

export interface McpServer {
  name: string
  type: 'http' | 'stdio' | 'sse' | 'ws'
  url?: string
  command?: string
  args?: string[]
  env?: Record<string, string>
  headers?: Record<string, string>
  source: SourceLayer
}

export interface ClaudePlugin {
  name: string
  version: string
  description?: string
  enabled: boolean
  path?: string
  source: SourceLayer
}

export interface ClaudeSettings {
  model?: string
  effortLevel?: string
  permissions?: {
    allow?: string[]
    deny?: string[]
    defaultMode?: string
  }
  hooks?: Record<string, unknown>
  enabledPlugins?: string[]
  env?: Record<string, string>
  source: SourceLayer
  raw: Record<string, unknown>
}

export interface ClaudeInstruction {
  content: string
  source: SourceLayer
  filePath: string
  imports?: string[]
}

export interface ClaudeMemory {
  name: string
  description: string
  type: string
  content: string
  filePath: string
}

export interface OverviewStats {
  agents: number
  skills: number
  rules: number
  hooks: number
  mcpServers: number
  plugins: number
  instructions: number
  memoryFiles: number
}

export interface ScanResult {
  agents: ClaudeAgent[]
  skills: ClaudeSkill[]
  rules: ClaudeRule[]
  hooks: ClaudeHook[]
  mcpServers: McpServer[]
  plugins: ClaudePlugin[]
  settings: ClaudeSettings[]
  instructions: ClaudeInstruction[]
  memory: ClaudeMemory[]
  overview: OverviewStats
}
