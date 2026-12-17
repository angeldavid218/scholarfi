import type { MessageTree } from './types'

export type TParams = Record<string, string | number>

function lookup(tree: MessageTree, path: string): string | undefined {
  const parts = path.split('.')
  let current: string | MessageTree | undefined = tree
  for (const part of parts) {
    if (!current || typeof current === 'string') return undefined
    current = current[part]
  }
  return typeof current === 'string' ? current : undefined
}

function interpolate(template: string, params?: TParams): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = params[key]
    return value === undefined || value === null ? `{${key}}` : String(value)
  })
}

export function translate(tree: MessageTree, key: string, params?: TParams): string {
  const raw = lookup(tree, key)
  if (raw === undefined) {
    if (import.meta.env.DEV) {
      console.warn(`[i18n] missing key: ${key}`)
    }
    return key
  }
  return interpolate(raw, params)
}
