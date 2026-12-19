'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useLang } from '../lib/LangContext'
import { loadState, saveState, exportJSON, type Asset } from '../lib/storage'
import Disclaimer from './Disclaimer'

function genId() {
  return Math.random().toString(36).slice(2)
}

interface ScanDraft {
  name: string
  type: string
  value: string
  tag: 'in' | 'out'
  notes?: string
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.readAsDataURL(file)
  })
}

const featureCards = (lang: string) => ([
  {
    href: '/calculator', emoji: '⚖️',
    label: lang === 'en' ? 'Faraid Calculator' : 'Kalkulator Faraid',
    desc: lang === 'en' ? 'Divide your registered estate' : 'Bahagikan harta terdaftar anda',
  },
  {
    href: '/checklist', emoji: '✅',
    label: lang === 'en' ? 'Next Steps' : 'Langkah Seterusnya',
    desc: lang === 'en' ? 'What to do after a death' : 'Apa yang perlu dilakukan selepas kematian',
  },
  {
    href: '/hibah', emoji: '📜',
    label: lang === 'en' ? 'Hibah & Wasiat Validity' : 'Kesahan Hibah & Wasiat',
    desc: lang === 'en' ? 'Check if a gift or will is valid' : 'Semak kesahan hadiah atau wasiat',
  },
  {
    href: '/learn', emoji: '📚',
    label: lang === 'en' ? 'Common Questions' : 'Soalan Lazim',
    desc: lang === 'en' ? 'Misconceptions & answers' : 'Ketidakfahaman & jawapan',
  },
  {
    href: '/ask', emoji: '🤖',
    label: lang === 'en' ? 'Ask AI' : 'Tanya AI',
    desc: lang === 'en' ? 'Ask the AI assistant (Nebius)' : 'Tanya pembantu AI (Nebius)',
  },
])

export default function AssetsContent({ isHome = false }: { isHome?: boolean }) {
  const { t, lang } = useLang()
  const a = t.assets

  const [assets, setAssets] = useState<Asset[]>([])
  const [name, setName] = useState('')
  const [type, setType] = useState<string>(a.types[0])
  const [value, setValue] = useState('')
  const [tag, setTag] = useState<'in' | 'out'>('in')
  const [joint, setJoint] = useState(false)

  // Document scan state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [scanning, setScanning] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [draft, setDraft] = useState<ScanDraft | null>(null)

  useEffect(() => {
    setAssets(loadState().assets)
  }, [])

  function persist(next: Asset[]) {
    setAssets(next)
    const s = loadState()
    saveState({ ...s, assets: next })
  }

  function addAsset() {
    if (!name.trim() || !value) return
    const next = [...assets, { id: genId(), name: name.trim(), type, value: parseFloat(value), tag, joint: joint || undefined }]
    persist(next)
    setName(''); setValue(''); setJoint(false)
  }

  function removeAsset(id: string) {
    persist(assets.filter(a => a.id !== id))
  }

  async function handleScan(file: File) {
    setScanning(true)
    setScanError(null)
    setDraft(null)
    try {
      const imageDataUrl = await readFileAsDataUrl(file)
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? `Scan failed (${res.status})`)
      setDraft({
        name: data.name ?? '',
        type: a.types.includes(data.type) ? data.type : a.types[a.types.length - 1],
        value: String(data.value ?? 0),
        tag: data.tag === 'out' ? 'out' : 'in',
        notes: data.notes,
      })
    } catch (e) {
      setScanError(e instanceof Error ? e.message : String(e))
    } finally {
      setScanning(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function confirmDraft() {
    if (!draft || !draft.name.trim() || !draft.value) return
    persist([...assets, {
      id: genId(),
      name: draft.name.trim(),
      type: draft.type,
      value: parseFloat(draft.value),
      tag: draft.tag,
    }])
    setDraft(null)
  }

  const inEstate = assets.filter(a => a.tag === 'in').reduce((s, a) => s + a.value, 0)
  const outEstate = assets.filter(a => a.tag === 'out').reduce((s, a) => s + a.value, 0)

  const rm = (n: number) => `RM ${n.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{a.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{a.subtitle}</p>

      {/* Scan a document with AI */}
      <div style={{ background: 'var(--green-pale)', border: '2px dashed var(--green-light)', borderRadius: 10, padding: '1rem 1.25rem', marginBottom: '1.5rem' }} className="no-print">
        <div style={{ fontWeight: 700, color: 'var(--green-dark)', marginBottom: 4 }}>
          📷 {lang === 'en' ? 'Scan a document (AI)' : 'Imbas dokumen (AI)'}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 10px' }}>
          {lang === 'en'
            ? 'Photograph a land title, car card, bank or EPF statement — Nebius AI extracts the asset for you to confirm.'
            : 'Ambil gambar geran tanah, kad kereta, penyata bank atau KWSP — AI Nebius akan ekstrak aset untuk anda sahkan.'}
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={e => {
            const f = e.target.files?.[0]
            if (f) handleScan(f)
          }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
          style={{
            padding: '10px 18px', borderRadius: 8, border: 'none',
            background: 'var(--green-mid)', color: 'white', fontWeight: 700,
            cursor: scanning ? 'wait' : 'pointer', fontSize: '0.95rem',
          }}
        >
          {scanning
            ? (lang === 'en' ? '⏳ Reading document…' : '⏳ Membaca dokumen…')
            : (lang === 'en' ? '📷 Choose / take photo' : '📷 Pilih / ambil gambar')}
        </button>

        {scanError && (
          <div style={{
            marginTop: 10, background: '#FFF3E0', border: '1px solid #F0A000',
            borderRadius: 8, padding: '8px 12px', fontSize: '0.85rem', color: '#5A3800',
          }}>
            ⚠️ {scanError}
          </div>
        )}
      </div>

      {/* AI-extracted draft confirmation */}
      {draft && (
        <div className="slide-in" style={{ background: 'white', border: '2px solid var(--green-light)', borderRadius: 10, padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ fontWeight: 700, color: 'var(--green-dark)', marginBottom: 8 }}>
            ✨ {lang === 'en' ? 'Extracted from your document — check and save' : 'Diekstrak daripada dokumen anda — semak dan simpan'}
          </div>
          {draft.notes && (
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 0, marginBottom: 10 }}>
              ℹ️ {draft.notes}
            </p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>{a.name}</label>
              <input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{a.type}</label>
              <select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })} style={inputStyle}>
                {a.types.map((tp: string) => <option key={tp}>{tp}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>{a.value}</label>
              <input type="number" min={0} value={draft.value} onChange={e => setDraft({ ...draft, value: e.target.value })} style={inputStyle} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>{a.tag}</label>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                {(['in', 'out'] as const).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setDraft({ ...draft, tag: opt })}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 8,
                      border: `2px solid ${draft.tag === opt ? 'var(--green-mid)' : 'var(--border)'}`,
                      background: draft.tag === opt ? 'var(--green-pale)' : 'white',
                      cursor: 'pointer', fontWeight: draft.tag === opt ? 700 : 400, fontSize: '0.88rem',
                    }}
                  >
                    {opt === 'in' ? a.inEstate : a.outEstate}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
            <button
              onClick={confirmDraft}
              disabled={!draft.name.trim() || !draft.value}
              style={{
                flex: 1, padding: '12px', borderRadius: 8, border: 'none',
                background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer',
              }}
            >
              ✓ {lang === 'en' ? 'Save asset' : 'Simpan aset'}
            </button>
            <button
              onClick={() => setDraft(null)}
              style={{
                padding: '12px 20px', borderRadius: 8, border: '1px solid var(--border)',
                background: 'white', cursor: 'pointer', fontWeight: 600,
              }}
            >
              ✕ {lang === 'en' ? 'Discard' : 'Buang'}
            </button>
          </div>
        </div>
      )}

      {/* Add form */}
      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>{a.name}</label>
            <input value={name} onChange={e => setName(e.target.value)} style={inputStyle} placeholder="e.g. Rumah Taman Jaya" />
          </div>
          <div>
            <label style={labelStyle}>{a.type}</label>
            <select value={type} onChange={e => setType(e.target.value)} style={inputStyle}>
              {a.types.map((tp: string) => <option key={tp}>{tp}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>{a.value}</label>
            <input type="number" min={0} value={value} onChange={e => setValue(e.target.value)} style={inputStyle} placeholder="e.g. 250000" />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>{a.tag}</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {(['in', 'out'] as const).map(opt => (
                <button
                  key={opt}
                  onClick={() => setTag(opt)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: 8,
                    border: `2px solid ${tag === opt ? 'var(--green-mid)' : 'var(--border)'}`,
                    background: tag === opt ? 'var(--green-pale)' : 'white',
                    cursor: 'pointer',
                    fontWeight: tag === opt ? 700 : 400,
                    fontSize: '0.88rem',
                  }}
                >
                  {opt === 'in' ? a.inEstate : a.outEstate}
                </button>
              ))}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.88rem', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={joint}
                onChange={e => setJoint(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: 'var(--green-mid)' }}
              />
              {a.jointHint}
            </label>
          </div>
        </div>
        <button
          onClick={addAsset}
          style={{ marginTop: '1rem', width: '100%', padding: '12px', borderRadius: 8, border: 'none', background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer' }}
        >
          + {a.addAsset}
        </button>
      </div>

      {/* Asset list */}
      {assets.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          {assets.map(asset => (
            <div
              key={asset.id}
              className="card-hover"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                background: 'white',
                border: '1px solid var(--border)',
                borderLeft: `4px solid ${asset.tag === 'in' ? 'var(--green-light)' : '#B0B0B0'}`,
                borderRadius: 8,
                padding: '12px 14px',
                marginBottom: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>
                  {asset.name}
                  {asset.joint && (
                    <span style={{
                      marginLeft: 8, fontSize: '0.72rem', fontWeight: 700,
                      background: 'var(--green-pale)', color: 'var(--green-dark)',
                      borderRadius: 4, padding: '2px 6px', verticalAlign: 'middle',
                    }}>
                      {lang === 'en' ? 'sepencarian' : 'sepencarian'}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {asset.type} · {rm(asset.value)}
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: 2, color: asset.tag === 'in' ? 'var(--green-dark)' : '#888' }}>
                  {asset.tag === 'in' ? a.inEstate : a.outEstate}
                </div>
              </div>
              <button
                onClick={() => removeAsset(asset.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#CC0000', fontSize: '1.1rem', padding: '4px 8px' }}
                aria-label="remove"
              >✕</button>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {assets.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '2rem 1rem',
          background: 'white',
          border: '2px dashed var(--border)',
          borderRadius: 10,
          marginBottom: '1.5rem',
          color: 'var(--text-muted)',
        }}>
          <div style={{ fontSize: '2.4rem', marginBottom: 8 }}>🏡</div>
          <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text)' }}>
            {lang === 'en' ? 'No assets yet' : 'Tiada aset lagi'}
          </div>
          <div style={{ fontSize: '0.88rem' }}>
            {lang === 'en'
              ? 'Add your first asset above — house, car, savings, EPF.'
              : 'Tambah aset pertama anda di atas — rumah, kereta, simpanan, KWSP.'}
          </div>
        </div>
      )}

      {/* Summary */}
      <div style={{ background: 'var(--green-pale)', borderRadius: 10, padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{a.inEstate}</span>
          <span style={{ fontWeight: 700 }}>{rm(inEstate)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          <span>{a.outEstate}</span>
          <span>{rm(outEstate)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--green-light)', paddingTop: 8 }}>
          <span style={{ fontWeight: 700, color: 'var(--green-dark)' }}>{a.total}</span>
          <span style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--green-dark)' }}>{rm(inEstate)}</span>
        </div>
      </div>

      {/* Export */}
      {assets.length > 0 && (
        <button
          onClick={() => exportJSON(loadState())}
          style={{ marginTop: '1rem', padding: '10px 20px', borderRadius: 8, border: '1px solid var(--border)', background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
        >
          ⬇️ {a.export}
        </button>
      )}

      {/* Feature cards — only on the home page */}
      {isHome && (
        <>
          <h2 style={{ margin: '2.5rem 0 1rem', fontSize: '1.2rem' }}>
            {lang === 'en' ? 'What would you like to do next?' : 'Apa yang anda ingin buat seterusnya?'}
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '1rem',
            }}
          >
            {featureCards(lang).map(c => (
              <Link
                key={c.href}
                href={c.href}
                className="card-hover"
                style={{
                  display: 'block',
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '1.25rem',
                  textDecoration: 'none',
                  color: 'var(--text)',
                }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{c.emoji}</div>
                <div style={{ fontWeight: 700, color: 'var(--green-dark)', marginBottom: 4 }}>
                  {c.label}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{c.desc}</div>
              </Link>
            ))}
          </div>
        </>
      )}

      <Disclaimer />
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }
const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.95rem', background: 'white' }
