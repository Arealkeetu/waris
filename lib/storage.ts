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
  /** Part of harta sepencarian (jointly acquired during marriage) */
  joint?: boolean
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

/**
 * Estate breakdown used by the calculator and the printable report.
 * Order per verified Malaysian practice: sepencarian survivor share is
 * carved out first, then burial/debts/wasiat come off the remainder.
 */
export interface EstateBreakdown {
  /** Sum of assets tagged "in estate" */
  grossInEstate: number
  /** Survivor's harta sepencarian portion (half of jointly-acquired in-estate assets) */
  sepencarianShare: number
  /** Burial costs */
  burial: number
  /** Outstanding debts */
  debts: number
  /** Wasiat amount (capped at 1/3 of post-burial/debts remainder by the caller) */
  wasiat: number
  /** The figure faraid applies to */
  netDistributable: number
}

export function computeBreakdown(state: AppState, burial: number, debts: number, wasiat: number): EstateBreakdown {
  const inEstate = state.assets.filter(x => x.tag === 'in')
  const grossInEstate = inEstate.reduce((s, x) => s + x.value, 0)
  const jointTotal = inEstate.filter(x => x.joint).reduce((s, x) => s + x.value, 0)
  const sepencarianShare = jointTotal / 2
  const afterSepencarian = grossInEstate - sepencarianShare
  // Wasiat is capped at 1/3 of the remainder after burial + debts
  const wasiatCap = Math.max(0, (afterSepencarian - burial - debts)) / 3
  const wasiatUsed = Math.min(Math.max(0, wasiat), wasiatCap)
  const netDistributable = Math.max(0, afterSepencarian - burial - debts - wasiatUsed)
  return {
    grossInEstate,
    sepencarianShare,
    burial,
    debts,
    wasiat: wasiatUsed,
    netDistributable,
  }
}
