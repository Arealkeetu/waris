'use client'

import { useState, useEffect, useRef } from 'react'
import { useLang } from '../lib/LangContext'
import { calculateFaraid, type HeirInput, type HeirShare } from '../lib/faraid'
import { Fraction } from '../lib/fraction'
import { loadState, computeBreakdown, type EstateBreakdown } from '../lib/storage'
import Disclaimer from './Disclaimer'

// Palette used for both the donut chart slices and the matching table rows
const HEIR_COLORS = ['#1B4332', '#2D6A4F', '#52B788', '#74C69D', '#95D5B2', '#B7E4C7', '#40916C', '#1D7A56']

function FractionDisplay({ f }: { f: Fraction }) {
  if (f.den === BigInt(1)) return <span>{f.num.toString()}</span>
  return (
    <span className="fraction">
      <span className="num">{f.num.toString()}</span>
      <span className="den">{f.den.toString()}</span>
    </span>
  )
}

// Animated RM amount: counts up from 0 to the target when first rendered
function AnimatedAmount({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let raf: number
    const start = performance.now()
    const duration = 700
    function tick(now: number) {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(value * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <span>RM {display.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
}

// Pure-SVG donut chart showing each heir's proportion of the estate
function ShareDonut({ shares }: { shares: { label: string; frac: number; color: string }[] }) {
  const size = 160
  const stroke = 22
  const r = (size - stroke) / 2
  const cx = size / 2
  const cy = size / 2
  const circumference = 2 * Math.PI * r

  let offset = 0
  const arcs = shares.map(s => {
    const arc = {
      dash: s.frac * circumference,
      offset: -offset * circumference,
      color: s.color,
    }
    offset += s.frac
    return arc
  })

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Share donut chart">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
      {arcs.map((a, i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={a.color}
          strokeWidth={stroke}
          strokeDasharray={`${a.dash} ${circumference - a.dash}`}
          strokeDashoffset={a.offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
      ))}
    </svg>
  )
}

function NumField({ label, value, onChange, min = 0, max = 10 }: {
  label: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
}) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.95rem' }}>
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          style={btnStyle}
          aria-label="decrease"
        >−</button>
        <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 700, fontSize: '1.2rem' }}>
          {value}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          style={btnStyle}
          aria-label="increase"
        >+</button>
      </div>
    </div>
  )
}

const btnStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'white',
  cursor: 'pointer',
  fontSize: '1.2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--green-dark)',
  fontWeight: 700,
}

export default function CalculatorContent() {
  const { t, lang } = useLang()
  const c = t.calculator

  const [deceasedMale, setDeceasedMale] = useState(true)
  const [wives, setWives] = useState(0)
  const [husbandAlive, setHusbandAlive] = useState(false)
  const [sons, setSons] = useState(0)
  const [daughters, setDaughters] = useState(0)
  const [fatherAlive, setFatherAlive] = useState(false)
  const [motherAlive, setMotherAlive] = useState(false)
  const [estateValue, setEstateValue] = useState('')
  const [useRegistered, setUseRegistered] = useState(true)
  const [result, setResult] = useState<ReturnType<typeof calculateFaraid> | null>(null)
  const [copied, setCopied] = useState(false)
  const resultRef = useRef(result)
  resultRef.current = result

  // Registered estate from the Asset Register: total of "in estate" assets,
  // plus the breakdown of what was set aside (hibah/waqf/amanah).
  const [registered, setRegistered] = useState<{ total: number; out: number; count: number } | null>(null)
  const [breakdown, setBreakdown] = useState<EstateBreakdown | null>(null)
  const [burial, setBurial] = useState('')
  const [debts, setDebts] = useState('')
  const [wasiat, setWasiat] = useState('')
  const [showDeductions, setShowDeductions] = useState(false)

  const refreshEstate = () => {
    const s = loadState()
    const inEstate = s.assets.filter(x => x.tag === 'in').reduce((sum, x) => sum + x.value, 0)
    const outEstate = s.assets.filter(x => x.tag === 'out').reduce((sum, x) => sum + x.value, 0)
    setRegistered({ total: inEstate, out: outEstate, count: s.assets.length })
    setBreakdown(computeBreakdown(s, parseFloat(burial) || 0, parseFloat(debts) || 0, parseFloat(wasiat) || 0))
  }

  useEffect(() => {
    refreshEstate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burial, debts, wasiat])

  // Effective estate: net distributable from the register unless overridden manually
  const manualNum = parseFloat(estateValue) || 0
  const estateNum = useRegistered && breakdown
    ? breakdown.netDistributable
    : manualNum

  function handleCalculate() {
    const input: HeirInput = {
      wives: deceasedMale ? wives : 0,
      husbandAlive: !deceasedMale ? husbandAlive : false,
      sons,
      daughters,
      fatherAlive,
      motherAlive,
    }
    setResult(calculateFaraid(input))
    setCopied(false)
    setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  function copySummary() {
    const r = resultRef.current
    if (!r || r.type !== 'shares') return
    const lines: string[] = []
    lines.push(lang === 'en' ? '🌙 Waris — Faraid summary' : '🌙 Waris — Ringkasan faraid')
    if (estateNum > 0) {
      lines.push((lang === 'en' ? 'Estate: ' : 'Harta: ') + `RM ${estateNum.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`)
    }
    r.shares.forEach((s: HeirShare) => {
      const fraction = s.share as Fraction
      let line = (lang === 'en' ? s.heir : s.heirMs) + ': ' + fraction.toString()
      if (estateNum > 0) {
        const amt = Number(fraction.num) / Number(fraction.den) * estateNum
        line += ` (RM ${amt.toLocaleString('en-MY', { minimumFractionDigits: 2 })})`
      }
      lines.push(line)
    })
    lines.push((lang === 'en' ? 'Educational guidance only — not a fatwa or legal advice.' : 'Panduan pendidikan sahaja — bukan fatwa atau nasihat undang-undang.'))
    const text = lines.join('\n')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(navigator as any).clipboard?.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{c.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{c.subtitle}</p>

      {/* Who can be entered — sets expectations before input */}
      <details style={{ marginBottom: '1.25rem', fontSize: '0.85rem' }} className="no-print">
        <summary style={{ cursor: 'pointer', color: 'var(--green-mid)', fontWeight: 600 }}>
          ℹ️ {lang === 'en' ? 'Who can I enter here?' : 'Siapa yang boleh dimasukkan?'}
        </summary>
        <p style={{ margin: '8px 0 0', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {lang === 'en'
            ? 'Supported: spouse (husband, or 1–4 wives), sons, daughters, father, mother. Other heirs (siblings, grandchildren, aul/radd cases) need a scholar or the Syariah Court — the app will point you there.'
            : 'Disokong: pasangan (suami, atau 1–4 isteri), anak lelaki, anak perempuan, bapa, ibu. Waris lain (adik-beradik, cucu, kes aul/radd) memerlukan ulama atau Mahkamah Syariah — aplikasi akan membawa anda ke sana.'}
        </p>
      </details>

      {/* Deceased gender */}
      <div style={{ marginBottom: '1.5rem' }}>
        <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>{c.deceased}</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ val: true, label: c.male }, { val: false, label: c.female }].map(opt => (
            <button
              key={String(opt.val)}
              onClick={() => { setDeceasedMale(opt.val); setWives(0); setHusbandAlive(false) }}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                border: `2px solid ${deceasedMale === opt.val ? 'var(--green-mid)' : 'var(--border)'}`,
                background: deceasedMale === opt.val ? 'var(--green-pale)' : 'white',
                cursor: 'pointer',
                fontWeight: deceasedMale === opt.val ? 700 : 400,
                color: 'var(--text)',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 10, border: '1px solid var(--border)', padding: '1.25rem 1.25rem 0.5rem' }}>
        {deceasedMale ? (
          <NumField label={c.wives} value={wives} onChange={setWives} max={4} />
        ) : (
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={husbandAlive}
                onChange={e => setHusbandAlive(e.target.checked)}
                style={{ width: 20, height: 20, accentColor: 'var(--green-mid)' }}
              />
              {c.husbandAlive}
            </label>
          </div>
        )}
        <NumField label={c.sons} value={sons} onChange={setSons} />
        <NumField label={c.daughters} value={daughters} onChange={setDaughters} />
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={fatherAlive}
              onChange={e => setFatherAlive(e.target.checked)}
              style={{ width: 20, height: 20, accentColor: 'var(--green-mid)' }}
            />
            {c.fatherAlive}
          </label>
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={motherAlive}
              onChange={e => setMotherAlive(e.target.checked)}
              style={{ width: 20, height: 20, accentColor: 'var(--green-mid)' }}
            />
            {c.motherAlive}
          </label>
        </div>
      </div>

      {/* Estate value — from the registered assets, or manual override */}
      <div style={{ marginTop: '1.25rem' }}>
        <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.95rem' }}>
          {c.totalEstate}
        </label>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 0, marginBottom: 6 }}>
          {c.totalEstateHint}
        </p>

        {registered && registered.count > 0 ? (
          <div style={{
            background: 'var(--green-pale)', border: '2px solid var(--green-light)',
            borderRadius: 10, padding: '1rem 1.25rem', marginBottom: 10,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--green-dark)' }}>
                  🏠 {lang === 'en' ? 'From your registered assets' : 'Daripada aset terdaftar anda'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {registered.count} {lang === 'en' ? 'assets' : 'aset'}
                  {registered.out > 0 && (
                    <> · {lang === 'en' ? 'excluding' : 'tidak termasuk'} RM {registered.out.toLocaleString('en-MY')} ({lang === 'en' ? 'hibah/waqf/amanah' : 'hibah/waqf/amanah'})</>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {breakdown && breakdown.sepencarianShare > 0 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    − {lang === 'en' ? 'sepencarian' : 'sepencarian'} RM {breakdown.sepencarianShare.toLocaleString('en-MY')}
                  </div>
                )}
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-dark)' }}>
                  RM {(useRegistered ? estateNum : breakdown?.grossInEstate ?? registered.total).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* Deductions (burial → debts → wasiat → faraid) */}
            <button
              onClick={() => setShowDeductions(v => !v)}
              style={{
                marginTop: 10, background: 'none', border: 'none', cursor: 'pointer',
                fontWeight: 700, color: 'var(--green-dark)', fontSize: '0.88rem', padding: 0,
              }}
            >
              {showDeductions ? '▾' : '▸'} {lang === 'en' ? 'Burial costs, debts & wasiat' : 'Kos pengebumian, hutang & wasiat'}
            </button>

            {showDeductions && (
              <div className="slide-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 10 }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    {lang === 'en' ? '⚰️ Burial (RM)' : '⚰️ Pengebumian (RM)'}
                  </label>
                  <input type="number" min={0} value={burial} onChange={e => setBurial(e.target.value)}
                    placeholder="0" style={deductionInputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    {lang === 'en' ? '💳 Debts (RM)' : '💳 Hutang (RM)'}
                  </label>
                  <input type="number" min={0} value={debts} onChange={e => setDebts(e.target.value)}
                    placeholder="0" style={deductionInputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                    {lang === 'en' ? '📜 Wasiat (RM)' : '📜 Wasiat (RM)'}
                  </label>
                  <input type="number" min={0} value={wasiat} onChange={e => setWasiat(e.target.value)}
                    placeholder="0" style={deductionInputStyle} />
                </div>
                {breakdown && breakdown.wasiat > 0 && parseFloat(wasiat) > breakdown.wasiat && (
                  <div style={{ gridColumn: '1 / -1', fontSize: '0.8rem', color: '#8B5000' }}>
                    ⚠️ {lang === 'en'
                      ? `Wasiat capped at 1/3 of the remainder: RM ${breakdown.wasiat.toLocaleString('en-MY', { maximumFractionDigits: 2 })}`
                      : `Wasiat dihadkan kepada 1/3 baki: RM ${breakdown.wasiat.toLocaleString('en-MY', { maximumFractionDigits: 2 })}`}
                  </div>
                )}
                <div style={{ gridColumn: '1 / -1', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {lang === 'en' ? 'Order: burial costs → debts → wasiat (max 1/3) → faraid. ' : 'Turutan: kos pengebumian → hutang → wasiat (maks 1/3) → faraid. '}
                  <strong>{lang === 'en' ? 'Distributable' : 'Boleh dibahagi'}: RM {breakdown?.netDistributable.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</strong>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button
                onClick={() => setUseRegistered(true)}
                style={{
                  flex: 1, padding: '8px', borderRadius: 8,
                  border: `2px solid ${useRegistered ? 'var(--green-mid)' : 'var(--border)'}`,
                  background: useRegistered ? 'var(--green-mid)' : 'var(--card)',
                  color: useRegistered ? 'white' : 'var(--text)',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                }}
              >
                {lang === 'en' ? 'Use this total' : 'Guna jumlah ini'}
              </button>
              <button
                onClick={() => setUseRegistered(false)}
                style={{
                  flex: 1, padding: '8px', borderRadius: 8,
                  border: `2px solid ${!useRegistered ? 'var(--green-mid)' : 'var(--border)'}`,
                  background: !useRegistered ? 'var(--green-mid)' : 'var(--card)',
                  color: !useRegistered ? 'white' : 'var(--text)',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                }}
              >
                {lang === 'en' ? 'Enter manually' : 'Masukkan secara manual'}
              </button>
            </div>
          </div>
        ) : null}

        {!useRegistered && (
          <input
            type="number"
            min={0}
            value={estateValue}
            onChange={e => setEstateValue(e.target.value)}
            placeholder="e.g. 300000"
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              fontSize: '1rem',
              background: 'var(--card)',
              color: 'var(--text)',
            }}
          />
        )}
        {useRegistered && registered && registered.count > 0 && registered.total === 0 && (
          <p style={{ fontSize: '0.85rem', color: '#8B5000', margin: 0 }}>
            ⚠️ {lang === 'en'
              ? 'All your registered assets are tagged outside the estate (hibah/waqf/amanah). Nothing to distribute.'
              : 'Semua aset terdaftar anda berada di luar harta pusaka (hibah/waqf/amanah). Tiada apa untuk dibahagikan.'}
          </p>
        )}
        {(!registered || registered.count === 0) && (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            💡 {lang === 'en'
              ? 'Tip: register your assets on the home page first and this field fills automatically.'
              : 'Tip: daftarkan aset anda di halaman utama dahulu dan ruangan ini akan diisi secara automatik.'}
          </p>
        )}
      </div>

      <button
        onClick={handleCalculate}
        style={{
          marginTop: '1.5rem',
          width: '100%',
          padding: '14px',
          borderRadius: 10,
          border: 'none',
          background: 'var(--green-mid)',
          color: 'white',
          fontWeight: 700,
          fontSize: '1.05rem',
          cursor: 'pointer',
        }}
      >
        {c.calculate}
      </button>

      {/* Results */}
      {result && (
        <div id="results" style={{ marginTop: '2rem' }}>
          {result.type === 'unsupported' ? (
            <div style={{
              background: '#FFF3E0',
              border: '2px solid #F0A000',
              borderRadius: 10,
              padding: '1.25rem',
            }}>
              <h2 style={{ color: '#8B5000', marginTop: 0 }}>⚠️ {c.unsupported}</h2>
              <p style={{ margin: 0, marginBottom: 12, color: '#5A3800' }}>
                {lang === 'en' ? result.reason : result.reasonMs}
              </p>
              <button
                onClick={() => {
                  // Hand the case to Ask AI with the heirs pre-filled
                  const heirs = [
                    deceasedMale ? (wives > 0 ? `${wives} wife/wives` : null) : (husbandAlive ? 'surviving husband' : null),
                    sons > 0 ? `${sons} son(s)` : null,
                    daughters > 0 ? `${daughters} daughter(s)` : null,
                    fatherAlive ? 'father alive' : null,
                    motherAlive ? 'mother alive' : null,
                  ].filter(Boolean).join(', ')
                  sessionStorage.setItem('waris_ask_prefill', lang === 'en'
                    ? `My case needs a scholar or Syariah Court. Heirs: ${heirs || 'none entered'}. What is the general Islamic ruling for this inheritance situation?`
                    : `Kes saya memerlukan ulama atau Mahkamah Syariah. Waris: ${heirs || 'tiada dimasukkan'}. Apakah hukum umum Islam untuk keadaan pusaka ini?`)
                  window.location.href = '/ask'
                }}
                style={{
                  padding: '10px 18px', borderRadius: 8, border: 'none',
                  background: 'var(--green-mid)', color: 'white', fontWeight: 700,
                  cursor: 'pointer', fontSize: '0.9rem',
                }}
              >
                🤖 {lang === 'en' ? 'Ask AI about this case' : 'Tanya AI tentang kes ini'}
              </button>
            </div>
          ) : (
            <>
              <h2 style={{ marginBottom: '1rem' }}>{c.results}</h2>

              {/* Donut chart + legend */}
              <div style={{
                display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap',
                background: 'white', border: '1px solid var(--border)', borderRadius: 10,
                padding: '1.25rem', marginBottom: '1rem',
              }}>
                <ShareDonut
                  shares={result.shares.map((s: HeirShare, i: number) => {
                    const fraction = s.share as Fraction
                    return {
                      label: lang === 'en' ? s.heir : s.heirMs,
                      frac: Number(fraction.num) / Number(fraction.den),
                      color: HEIR_COLORS[i % HEIR_COLORS.length],
                    }
                  })}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 180 }}>
                  {result.shares.map((s: HeirShare, i: number) => {
                    const fraction = s.share as Fraction
                    return (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                        <span style={{
                          width: 12, height: 12, borderRadius: 3, flexShrink: 0,
                          background: HEIR_COLORS[i % HEIR_COLORS.length],
                        }} />
                        <span style={{ fontWeight: 600 }}>{lang === 'en' ? s.heir : s.heirMs}</span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {(Number(fraction.num) / Number(fraction.den) * 100).toFixed(1)}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Shares table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <thead>
                    <tr style={{ background: 'var(--green-pale)' }}>
                      <th style={thStyle}>{c.heir}</th>
                      <th style={thStyle}>{c.share}</th>
                      {estateNum > 0 && <th style={thStyle}>{c.amount}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {result.shares.map((s: HeirShare, i: number) => {
                      const fraction = s.share as Fraction
                      const amount = estateNum > 0
                        ? (Number(fraction.num) / Number(fraction.den) * estateNum)
                        : null
                      const rowColor = HEIR_COLORS[i % HEIR_COLORS.length]
                      return (
                        <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                          <td style={tdStyle}>
                            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: rowColor, marginRight: 8, verticalAlign: 'middle' }} />
                            {lang === 'en' ? s.heir : s.heirMs}
                          </td>
                          <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--green-dark)', fontSize: '1.2rem' }}>
                            <FractionDisplay f={fraction} />
                          </td>
                          {estateNum > 0 && (
                            <td style={tdStyle}>
                              <AnimatedAmount value={amount!} />
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Print & share actions */}
              <div style={{ display: 'flex', gap: 8, marginTop: '1rem', flexWrap: 'wrap' }} className="no-print">
                <button onClick={() => window.print()} style={secondaryBtn}>
                  🖨️ {lang === 'en' ? 'Print estate report (PDF)' : 'Cetak laporan harta (PDF)'}
                </button>
                <button onClick={copySummary} style={secondaryBtn}>
                  {copied
                    ? (lang === 'en' ? '✅ Copied!' : '✅ Disalin!')
                    : (lang === 'en' ? '📋 Copy summary (WhatsApp)' : '📋 Salin ringkasan (WhatsApp)')}
                </button>
              </div>

              {/* Full estate report — shown when printing the results */}
              <div id="estate-report" style={{ display: 'none' }}>
                <h1 style={{ fontSize: '1.4rem' }}>🌙 Waris — {lang === 'en' ? 'Estate Report' : 'Laporan Harta Pusaka'}</h1>
                <p style={{ fontSize: '0.85rem', color: '#5A5A5A' }}>
                  {new Date().toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', { dateStyle: 'long' })}
                </p>
                {breakdown && (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', marginBottom: 12 }}>
                    <tbody>
                      <tr><td style={{ padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{lang === 'en' ? 'Registered assets (in estate)' : 'Aset terdaftar (dalam pusaka)'}</td><td style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>RM {breakdown.grossInEstate.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</td></tr>
                      {breakdown.sepencarianShare > 0 && (
                        <tr><td style={{ padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{lang === 'en' ? "Spouse's harta sepencarian (½ of jointly acquired)" : 'Harta sepencarian pasangan (½ daripada harta bersama)'}</td><td style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>− RM {breakdown.sepencarianShare.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</td></tr>
                      )}
                      {breakdown.burial > 0 && (
                        <tr><td style={{ padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{lang === 'en' ? 'Burial costs' : 'Kos pengebumian'}</td><td style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>− RM {breakdown.burial.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</td></tr>
                      )}
                      {breakdown.debts > 0 && (
                        <tr><td style={{ padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{lang === 'en' ? 'Debts' : 'Hutang'}</td><td style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>− RM {breakdown.debts.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</td></tr>
                      )}
                      {breakdown.wasiat > 0 && (
                        <tr><td style={{ padding: '6px 8px', borderBottom: '1px solid #ddd' }}>{lang === 'en' ? 'Wasiat (capped at 1/3)' : 'Wasiat (maks 1/3)'}</td><td style={{ textAlign: 'right', padding: '6px 8px', borderBottom: '1px solid #ddd' }}>− RM {breakdown.wasiat.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</td></tr>
                      )}
                      <tr><td style={{ padding: '6px 8px', fontWeight: 700 }}><strong>{lang === 'en' ? 'Net distributable estate' : 'Harta pusaka boleh dibahagi'}</strong></td><td style={{ textAlign: 'right', padding: '6px 8px', fontWeight: 700 }}><strong>RM {breakdown.netDistributable.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</strong></td></tr>
                    </tbody>
                  </table>
                )}
                <p style={{ fontSize: '0.8rem', color: '#5A5A5A' }}>
                  {lang === 'en'
                    ? 'Educational guidance only — not a fatwa or legal advice. Only the Syariah Court can issue a faraid certificate.'
                    : 'Panduan pendidikan sahaja — bukan fatwa atau nasihat undang-undang. Hanya Mahkamah Syariah yang boleh mengeluarkan sijil faraid.'}
                </p>
              </div>

              {/* Step-by-step working */}
              <details style={{ marginTop: '1.5rem' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--green-dark)', fontSize: '1rem', padding: '8px 0' }}>
                  {c.steps}
                </summary>
                <ol style={{ marginTop: '0.75rem', paddingLeft: '1.25rem', lineHeight: 1.7 }}>
                  {(lang === 'en' ? result.steps : result.stepsMs).map((s: string, i: number) => (
                    <li key={i} style={{ marginBottom: 6, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{s}</li>
                  ))}
                </ol>
              </details>

              <Disclaimer />
            </>
          )}
        </div>
      )}
    </div>
  )
}

const thStyle: React.CSSProperties = {
  padding: '10px 14px',
  textAlign: 'left',
  fontWeight: 700,
  color: 'var(--green-dark)',
  fontSize: '0.9rem',
}

const tdStyle: React.CSSProperties = {
  padding: '12px 14px',
  fontSize: '0.95rem',
}

const secondaryBtn: React.CSSProperties = {
  padding: '10px 16px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.9rem',
  color: 'var(--green-dark)',
}

const deductionInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  fontSize: '0.95rem',
  background: 'var(--card)',
  color: 'var(--text)',
}
