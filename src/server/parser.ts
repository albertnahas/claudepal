import matter from 'gray-matter'
import type {
  ClaudeAgent,
  ClaudeSkill,
  ClaudeInstruction,
  ClaudeMemory,
  SourceLayer,
} from '../types.js'

export function parseFrontmatter(content: string): { data: Record<string, unknown>; content: string } {
  try {
    const result = matter(content)
    return { data: result.data as Record<string, unknown>, content: result.content }
  } catch {
    return { data: {}, content }
  }
}

export function enrichAgent(agent: ClaudeAgent): ClaudeAgent {
  const { data, content } = parseFrontmatter(agent.content)
  return {
    ...agent,
    description: (data.description as string) ?? agent.description,
    tools: toStringArray(data['allowed-tools'] ?? data.tools),
    disallowedTools: toStringArray(data['disallowed-tools']),
    model: (data.model as string | undefined) ?? agent.model,
    permissionMode: data['permission-mode'] as string | undefined,
    maxTurns: data['max-turns'] as number | undefined,
    memory: data.memory as string | undefined,
    background: data.background as string | undefined,
    isolation: data.isolation as string | undefined,
    skills: data.skills as string[] | undefined,
    content,
  }
}

function toStringArray(val: unknown): string[] | undefined {
  if (Array.isArray(val)) return val.map(String)
  if (typeof val === 'string') return val.split(/,\s*/).filter(Boolean)
  return undefined
}

export function enrichSkill(skill: ClaudeSkill): ClaudeSkill {
  const { data, content } = parseFrontmatter(skill.content)
  return {
    ...skill,
    description: (data.description as string) ?? skill.description,
    argumentHint: data['argument-hint'] as string | undefined,
    disableModelInvocation: data['disable-model-invocation'] as boolean | undefined,
    userInvocable: data['user-invocable'] as boolean | undefined,
    allowedTools: toStringArray(data['allowed-tools'] ?? data.allowedTools),
    model: data.model as string | undefined,
    context: data.context as string | undefined,
    agent: data.agent as string | undefined,
    content,
  }
}

export function enrichInstruction(instruction: ClaudeInstruction): ClaudeInstruction {
  // Extract @filename imports
  const imports = [...instruction.content.matchAll(/@([^\s\n]+)/g)].map((m) => m[1])
  return { ...instruction, imports }
}

export function enrichMemory(memory: ClaudeMemory): ClaudeMemory {
  const { data, content } = parseFrontmatter(memory.content)
  return {
    ...memory,
    name: (data.name as string) ?? memory.name,
    description: (data.description as string) ?? memory.description,
    type: (data.type as string) ?? memory.type,
    content,
  }
}
