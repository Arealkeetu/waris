'use client'

import { useState } from 'react'
import { useLang } from '../lib/LangContext'
import Disclaimer from './Disclaimer'

type Section = 'hibah' | 'wasiat'

interface Warning {
  level: 'warn' | 'info' | 'ok'
  en: string
  ms: string
}

export default function HibahContent() {
  const { t, lang } = useLang()
  const [section, setSection] = useState<Section>('hibah')

  // Hibah checker state
  const [hibahGiftValue, setHibahGiftValue] = useState('')
  const [hibahHasDoc, setHibahHasDoc] = useState<boolean | null>(null)
  const [hibahDelivered, setHibahDelivered] = useState<boolean | null>(null)
  const [hibahResult, setHibahResult] = useState<Warning[] | null>(null)

  // Wasiat checker state
  const [wasiatPct, setWasiatPct] = useState('')
  const [wasiatToHeir, setWasiatToHeir] = useState<boolean | null>(null)
  const [wasiatResult, setWasiatResult] = useState<Warning[] | null>(null)

  function checkHibah() {
    const warnings: Warning[] = []
    if (hibahDelivered === false) {
      warnings.push({
        level: 'warn',
        en: '⚠️ Hibah requires actual delivery (qabd) to the recipient during the giver\'s lifetime. A gift not delivered may be treated as part of the estate.',
        ms: '⚠️ Hibah memerlukan penyerahan sebenar (qabd) kepada penerima semasa hayat pemberi. Hadiah yang tidak diserahkan mungkin dianggap sebahagian daripada harta pusaka.',
      })
    }
    if (hibahHasDoc === false) {
      warnings.push({
        level: 'warn',
        en: '⚠️ No documentation found. Hibah should be supported by written proof of intention and delivery — a deed of gift, statutory declaration, or property transfer at the land office.',
        ms: '⚠️ Tiada dokumentasi. Hibah sepatutnya disokong dengan bukti bertulis niat dan penyerahan — surat ikatan hibah, akuan berkanun, atau pemindahan hartanah di pejabat tanah.',
      })
    }
    if (hibahDelivered && hibahHasDoc) {
      warnings.push({
        level: 'ok',
        en: '✅ This hibah appears to meet the basic requirements. The asset should be outside the estate if the gift and delivery are properly documented.',
        ms: '✅ Hibah ini nampaknya memenuhi keperluan asas. Aset ini sepatutnya di luar harta pusaka jika hadiah dan penyerahan didokumentasikan dengan betul.',
      })
    }
    warnings.push({
      level: 'info',
      en: 'ℹ️ For land, the hibah must be registered at the Land Office during the giver\'s lifetime to be effective.',
      ms: 'ℹ️ Bagi tanah, hibah mesti didaftarkan di Pejabat Tanah semasa hayat pemberi untuk berkuat kuasa.',
    })
    setHibahResult(warnings)
  }

  function checkWasiat() {
    const pct = parseFloat(wasiatPct) || 0
    const warnings: Warning[] = []

    if (pct > 33.33) {
      warnings.push({
        level: 'warn',
        en: `⚠️ The wasiat amount (${pct}% of estate) exceeds the maximum one-third (33.33%) allowed under Islamic law. The excess is void unless all heirs consent after death.`,
        ms: `⚠️ Jumlah wasiat (${pct}% daripada harta pusaka) melebihi had maksimum satu pertiga (33.33%) yang dibenarkan. Lebihan adalah tidak sah melainkan semua waris bersetuju selepas kematian.`,
      })
    } else if (pct > 0) {
      warnings.push({
        level: 'ok',
        en: `✅ ${pct}% is within the one-third limit.`,
        ms: `✅ ${pct}% adalah dalam had satu pertiga.`,
      })
    }

    if (wasiatToHeir === true) {
      warnings.push({
        level: 'warn',
        en: '⚠️ A wasiat to a legal heir (waris) is NOT valid under Islamic law unless ALL other heirs consent after the death. This is a common cause of family disputes.',
        ms: '⚠️ Wasiat kepada waris yang sah TIDAK sah di bawah undang-undang Islam melainkan SEMUA waris lain bersetuju selepas kematian. Ini adalah punca biasa pertikaian keluarga.',
      })
    }

    warnings.push({
      level: 'info',
      en: 'ℹ️ A valid wasiat must be made by a sane adult, voluntarily, without duress. It takes effect only after death.',
      ms: 'ℹ️ Wasiat yang sah mesti dibuat oleh orang dewasa yang waras, secara sukarela, tanpa paksaan. Ia berkuat kuasa hanya selepas kematian.',
    })
    setWasiatResult(warnings)
  }

  const warnBg = { warn: '#FFF3E0', info: '#E8F4FD', ok: '#E8F8F0' }
  const warnBorder = { warn: '#F0A000', info: '#3498DB', ok: '#27AE60' }

  function WarnCard({ w }: { w: Warning }) {
    return (
      <div style={{
        background: warnBg[w.level],
        border: `1px solid ${warnBorder[w.level]}`,
        borderRadius: 8,
        padding: '10px 14px',
        marginBottom: 8,
        fontSize: '0.9rem',
        lineHeight: 1.5,
      }}>
        {lang === 'en' ? w.en : w.ms}
      </div>
    )
  }

  const yesNo = (val: boolean | null, set: (v: boolean) => void, yesLabel: string, noLabel: string) => (
    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
      {[{ v: true, l: yesLabel }, { v: false, l: noLabel }].map(opt => (
        <button
          key={String(opt.v)}
          onClick={() => set(opt.v)}
          style={{
            flex: 1, padding: '8px', borderRadius: 8,
            border: `2px solid ${val === opt.v ? 'var(--green-mid)' : 'var(--border)'}`,
            background: val === opt.v ? 'var(--green-pale)' : 'white',
            cursor: 'pointer', fontWeight: val === opt.v ? 700 : 400,
          }}
        >{opt.l}</button>
      ))}
    </div>
  )

  const yes = lang === 'en' ? 'Yes' : 'Ya'
  const no = lang === 'en' ? 'No' : 'Tidak'

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{t.hibah.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{t.hibah.subtitle}</p>

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
        {(['hibah', 'wasiat'] as Section[]).map(s => (
          <button
            key={s}
            onClick={() => setSection(s)}
            style={{
              flex: 1, padding: '10px', borderRadius: 8,
              border: `2px solid ${section === s ? 'var(--green-mid)' : 'var(--border)'}`,
              background: section === s ? 'var(--green-pale)' : 'white',
              cursor: 'pointer', fontWeight: section === s ? 700 : 400,
              color: section === s ? 'var(--green-dark)' : 'var(--text)',
              textTransform: 'capitalize',
            }}
          >{s === 'hibah' ? 'Hibah' : (lang === 'en' ? 'Wasiat (Will)' : 'Wasiat')}</button>
        ))}
      </div>

      {section === 'hibah' && (
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: '1.25rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
            {lang === 'en' ? 'Check a hibah (lifetime gift)' : 'Semak hibah (hadiah semasa hayat)'}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 0 }}>
            {lang === 'en'
              ? 'Hibah is a gift made during life. For it to be outside the estate, it must meet these conditions.'
              : 'Hibah ialah hadiah yang dibuat semasa hayat. Untuk berada di luar harta pusaka, ia mesti memenuhi syarat-syarat ini.'}
          </p>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>
              {lang === 'en' ? 'Was the gift formally documented?' : 'Adakah hadiah itu didokumentasikan secara rasmi?'}
            </label>
            {yesNo(hibahHasDoc, setHibahHasDoc, yes, no)}
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>
              {lang === 'en' ? 'Was the gift physically handed over (delivered) to the recipient during the giver\'s lifetime?' : 'Adakah hadiah itu diserahkan secara fizikal kepada penerima semasa hayat pemberi?'}
            </label>
            {yesNo(hibahDelivered, setHibahDelivered, yes, no)}
          </div>

          <button
            onClick={checkHibah}
            style={{ width: '100%', padding: '12px', borderRadius: 8, border: 'none', background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer' }}
          >
            {lang === 'en' ? 'Check hibah' : 'Semak hibah'}
          </button>

          {hibahResult && (
            <div style={{ marginTop: '1rem' }}>
              {hibahResult.map((w, i) => <WarnCard key={i} w={w} />)}
            </div>
          )}
        </div>
      )}

      {section === 'wasiat' && (
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 10, padding: '1.25rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>
            {lang === 'en' ? 'Check a wasiat (will)' : 'Semak wasiat'}
          </h2>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>
              {lang === 'en' ? 'What percentage of the estate is bequeathed? (%)' : 'Berapa peratus harta pusaka yang diwasiatkan? (%)'}
            </label>
            <input
              type="number" min={0} max={100} value={wasiatPct} onChange={e => setWasiatPct(e.target.value)}
              placeholder="e.g. 20" style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', fontSize: '1rem', background: 'white', marginTop: 6 }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>
              {lang === 'en' ? 'Is the wasiat to a legal heir (waris faraid)?' : 'Adakah wasiat ini kepada waris faraid?'}
            </label>
            {yesNo(wasiatToHeir, setWasiatToHeir, yes, no)}
          </div>

          <button
            onClick={checkWasiat}
            style={{ width: '100%', padding: '12px', borderRadius: 8, border: 'none', background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer' }}
          >
            {lang === 'en' ? 'Check wasiat' : 'Semak wasiat'}
          </button>

          {wasiatResult && (
            <div style={{ marginTop: '1rem' }}>
              {wasiatResult.map((w, i) => <WarnCard key={i} w={w} />)}
            </div>
          )}
        </div>
      )}

      <Disclaimer />
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontWeight: 600, marginBottom: 2, fontSize: '0.9rem' }
