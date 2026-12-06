import type { ReactElement } from 'react'
import type { ProviderBypassEditorProps } from './types'
import { useState } from 'react'
import { isValidProviderPattern, matchesProviderPattern } from '../shared'
import { CLASSES } from './constants'
import { ToolActivatorButton, ToolActivatorInput, ToolActivatorSwitch, ToolActivatorTag } from './primitives'

/**
 * Per-provider bypass editor: toggles for live registered LLM providers plus
 * custom exact IDs or trailing-wildcard prefix rules (for example `acp-*`).
 */
export function ProviderBypassEditor({ disabled, patterns, providers, onChange }: ProviderBypassEditorProps): ReactElement {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const providerIds = new Set(providers.map(provider => provider.id))
  const customRules = patterns.filter(pattern => !providerIds.has(pattern))

  const toggleProvider = (providerId: string, next: boolean): void => {
    const updated = new Set(patterns)
    if (next)
      updated.add(providerId)
    else
      updated.delete(providerId)
    onChange([...updated])
  }

  const addRule = (): void => {
    const normalized = draft.trim()
    if (normalized === '')
      return
    if (!isValidProviderPattern(normalized)) {
      setError('提供方规则只能包含字母、数字、点、横线、下划线，可选以 * 结尾（如 acp-*）。')
      return
    }
    setError('')
    setDraft('')
    if (!patterns.includes(normalized))
      onChange([...patterns, normalized])
  }

  const removeRule = (pattern: string): void => {
    onChange(patterns.filter(item => item !== pattern))
  }

  return (
    <div className={CLASSES.groups}>
      {providers.length > 0
        ? (
            <ul className={CLASSES.list}>
              {providers.map((provider) => {
                const direct = patterns.includes(provider.id)
                const coveredByRule = !direct && patterns.some(pattern => matchesProviderPattern(provider.id, pattern))
                return (
                  <li className={CLASSES.row} key={provider.id}>
                    <span className={CLASSES.rowText}>
                      <span className={CLASSES.rowName}>
                        {provider.name}
                        {provider.name === provider.id ? null : <ToolActivatorTag tone="neutral">{provider.id}</ToolActivatorTag>}
                        {coveredByRule ? <ToolActivatorTag tone="neutral">已被规则匹配</ToolActivatorTag> : null}
                      </span>
                      <span className={CLASSES.rowMeta}>命中该提供方时直接透传全部工具，不隐藏也不注入 activate_tools。</span>
                    </span>
                    <ToolActivatorSwitch
                      checked={direct || coveredByRule}
                      disabled={disabled === true || coveredByRule}
                      label={`跳过提供方 ${provider.id}`}
                      onChange={next => toggleProvider(provider.id, next)}
                    />
                  </li>
                )
              })}
            </ul>
          )
        : null}
      {customRules.length > 0
        ? (
            <ul className={CLASSES.list}>
              {customRules.map(pattern => (
                <li className={CLASSES.row} key={pattern}>
                  <span className={CLASSES.rowText}>
                    <span className={CLASSES.rowName}>
                      {pattern}
                      {pattern.endsWith('*') ? <ToolActivatorTag tone="neutral">通配规则</ToolActivatorTag> : <ToolActivatorTag tone="neutral">自定义</ToolActivatorTag>}
                    </span>
                  </span>
                  <ToolActivatorButton
                    disabled={disabled === true}
                    onClick={() => removeRule(pattern)}
                    size="sm"
                    variant="ghost"
                  >
                    {`移除 ${pattern}`}
                  </ToolActivatorButton>
                </li>
              ))}
            </ul>
          )
        : null}
      <div className={CLASSES.toolbar}>
        <ToolActivatorInput
          disabled={disabled}
          onValueChange={(value) => {
            setDraft(value)
            if (error !== '')
              setError('')
          }}
          placeholder="输入提供方 ID 或前缀通配，例如 acp-*"
          value={draft}
        />
        <ToolActivatorButton
          disabled={disabled === true || draft.trim() === ''}
          onClick={addRule}
          size="sm"
          variant="outline"
        >
          添加跳过规则
        </ToolActivatorButton>
      </div>
      {error === '' ? null : <p className={CLASSES.error} role="alert">{error}</p>}
    </div>
  )
}
