import type { BuilderNode } from './types'

export type FieldConfig = Record<string, unknown>

export const parseConfig = (raw: string): FieldConfig => {
  if (!raw.trim()) {
    return {}
  }

  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export const stringifyConfig = (config: FieldConfig) => `${JSON.stringify(config, null, 2)}`

export const getConfigValue = <T>(node: BuilderNode, key: string, fallback: T): T => {
  const config = parseConfig(node.extraConfig)
  return (config[key] as T | undefined) ?? fallback
}

export const patchNodeConfig = (node: BuilderNode, patch: FieldConfig): string => {
  const current = parseConfig(node.extraConfig)
  const next = { ...current }

  Object.entries(patch).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) {
      delete next[key]
      return
    }

    next[key] = value
  })

  return stringifyConfig(next)
}
