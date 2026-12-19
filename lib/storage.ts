/**
 * localStorage helpers — typed, with a safe fallback when storage is unavailable.
 */

import type { Lang } from './i18n'

export interface Asset {
  id: string
  name: string
  type: string
  value: number
  tag: 'in' | 'out'
}

export interface Deductions {
  burial: number
  debts: number
  wasiat: number
}

export interface AppState {
  assets: Asset[]
  deductions: Deductions
  lang: Lang
  checklistDone: Record<string, boolean>
  dark: boolean
}

const KEY = 'waris_state'

const defaults: AppState = {
  assets: [],
  deductions: { burial: 0, debts: 0, wasiat: 0 },
  lang: 'en',
  checklistDone: {},
  dark: false,
}

// Minimal listeners so other modules (cloud sync) can react to saves
type Listener = (state: AppState) => void
const listeners = new Set<Listener>()

export function onStateChange(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export function loadState(): AppState {
  return safe(() => {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...defaults }
    return { ...defaults, ...JSON.parse(raw) }
  }, { ...defaults })
}

export function saveState(state: AppState): void {
  safe(() => localStorage.setItem(KEY, JSON.stringify(state)), undefined)
  listeners.forEach(fn => fn(state))
}

export function exportJSON(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'waris-data.json'
  a.click()
  URL.revokeObjectURL(url)
}
