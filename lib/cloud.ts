/**
 * Cloud sync via the app's /api/sync route (Supabase behind it).
 * Keyed by an anonymous device id stored in localStorage — no login.
 * Every call is safe to run when Supabase is not configured: it just
 * returns null / false and the app keeps working locally.
 */

import { loadState, saveState, type AppState } from './storage'

const DEVICE_KEY = 'waris_device_id'

function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id) {
      id = 'dev-' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36)
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch {
    return 'dev-fallback'
  }
}

export function cloudConfigured(): Promise<boolean> {
  return fetch('/api/sync?deviceId=probe-probe-probe')
    .then(res => res.status !== 503)
    .catch(() => false)
}

export function pushState(state: AppState): Promise<boolean> {
  return fetch('/api/sync', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ deviceId: getDeviceId(), state }),
  })
    .then(res => res.ok)
    .catch(() => false)
}

export async function pullState(): Promise<AppState | null> {
  try {
    const res = await fetch(`/api/sync?deviceId=${encodeURIComponent(getDeviceId())}`)
    if (!res.ok) return null
    const data = await res.json()
    if (data && typeof data.state === 'object' && data.state !== null) {
      return data.state as AppState
    }
    return null
  } catch {
    return null
  }
}

/**
 * On first load: if the cloud has a state and local storage is empty/new,
 * adopt the cloud copy. Returns true if cloud data was pulled.
 */
export async function bootstrapFromCloud(): Promise<boolean> {
  const local = loadState()
  const localHasData = local.assets.length > 0
    || Object.keys(local.checklistDone ?? {}).length > 0
  if (localHasData) return false
  const cloud = await pullState()
  if (cloud && (cloud.assets?.length > 0 || Object.keys(cloud.checklistDone ?? {}).length > 0)) {
    saveState({ ...local, ...cloud, dark: local.dark })
    return true
  }
  return false
}
