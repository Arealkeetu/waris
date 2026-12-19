import { NextResponse } from 'next/server'

// Minimal REST calls against Supabase PostgREST — no SDK dependency needed.

const TABLE = 'waris_state'

function baseUrl(): string | null {
  const url = process.env.SUPABASE_URL
  if (!url) return null
  return url.replace(/\/$/, '')
}

function headers(): Record<string, string> {
  return {
    apikey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? '',
    Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? ''}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=merge-duplicates',
  }
}

export async function GET(req: Request) {
  const base = baseUrl()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY
  if (!base || !key) {
    return NextResponse.json({ error: 'Supabase is not configured on the server.' }, { status: 503 })
  }
  const deviceId = new URL(req.url).searchParams.get('deviceId')
  if (!deviceId || !/^[A-Za-z0-9_-]{6,64}$/.test(deviceId)) {
    return NextResponse.json({ error: 'A valid deviceId is required.' }, { status: 400 })
  }
  try {
    const res = await fetch(
      `${base}/rest/v1/${TABLE}?device_id=eq.${encodeURIComponent(deviceId)}&select=state`,
      { headers: headers(), cache: 'no-store' },
    )
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ error: `Supabase error (${res.status}). ${text.slice(0, 200)}` }, { status: 502 })
    }
    const rows = await res.json()
    const state = Array.isArray(rows) && rows.length > 0 ? rows[0].state : null
    return NextResponse.json({ state })
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach Supabase: ${e instanceof Error ? e.message : String(e)}` },
      { status: 502 },
    )
  }
}

export async function PUT(req: Request) {
  const base = baseUrl()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY
  if (!base || !key) {
    return NextResponse.json({ error: 'Supabase is not configured on the server.' }, { status: 503 })
  }
  let deviceId = ''
  let state: unknown = null
  try {
    const body = await req.json()
    deviceId = String(body.deviceId ?? '')
    state = body.state
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
  if (!deviceId || !/^[A-Za-z0-9_-]{6,64}$/.test(deviceId)) {
    return NextResponse.json({ error: 'A valid deviceId is required.' }, { status: 400 })
  }
  if (typeof state !== 'object' || state === null) {
    return NextResponse.json({ error: 'state must be an object.' }, { status: 400 })
  }
  try {
    const res = await fetch(`${base}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ device_id: deviceId, state }),
    })
    if (!res.ok && res.status !== 409) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ error: `Supabase error (${res.status}). ${text.slice(0, 200)}` }, { status: 502 })
    }
    if (res.status === 409) {
      // Row exists (no upsert header effect) — fall back to PATCH
      const patch = await fetch(
        `${base}/rest/v1/${TABLE}?device_id=eq.${encodeURIComponent(deviceId)}`,
        {
          method: 'PATCH',
          headers: headers(),
          body: JSON.stringify({ state }),
        },
      )
      if (!patch.ok) {
        const text = await patch.text().catch(() => '')
        return NextResponse.json({ error: `Supabase error (${patch.status}). ${text.slice(0, 200)}` }, { status: 502 })
      }
    }
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json(
      { error: `Could not reach Supabase: ${e instanceof Error ? e.message : String(e)}` },
      { status: 502 },
    )
  }
}
