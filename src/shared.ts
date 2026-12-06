export interface ToolGroup {
  identifier: string
  name: string
  description: string
  tools: readonly string[]
  sections: readonly string[]
}

export interface ToolPolicy {
  basicTools: readonly string[]
  bypassProviders: readonly string[]
  requireApproval: boolean
  autoGroupMcp: boolean
  groups: readonly ToolGroup[]
  sectionTools: Readonly<Record<string, readonly string[]>>
}

/** Factory defaults; an explicit basicTools list may add or remove any of these. */
export const BASE_TOOLS: readonly string[] = ['read', 'glob', 'grep', 'write', 'edit', 'skill', 'ask_user_question', 'todo_write']

/** Valid provider ID or trailing-wildcard prefix rule (e.g. `acp-antigravity`, `acp-*`, `*`). */
export const PROVIDER_PATTERN_RE = /^[\w.-]+\*?$|^\*$/u

export const DEFAULT_POLICY: ToolPolicy = {
  basicTools: [...BASE_TOOLS],
  bypassProviders: [],
  requireApproval: true,
  autoGroupMcp: true,
  groups: [],
  sectionTools: {},
}

export function isValidProviderPattern(pattern: string): boolean {
  return PROVIDER_PATTERN_RE.test(pattern)
}

export function matchesProviderPattern(provider: string | undefined, pattern: string): boolean {
  if (!provider || !pattern)
    return false
  if (pattern === '*')
    return true
  if (pattern.endsWith('*'))
    return provider.startsWith(pattern.slice(0, -1))
  return provider === pattern
}

export function isProviderBypassed(provider: string | undefined, patterns: readonly string[] | undefined): boolean {
  if (!provider || !patterns || patterns.length === 0)
    return false
  return patterns.some(pattern => matchesProviderPattern(provider, pattern))
}

export const PACKAGE_NAME = 'dsh-tool-activator'
export const CONFIG_ROW_ID = 'tool-activator'
export const MINIMUM_CORE_VERSION = '0.2.0-rc.2'
