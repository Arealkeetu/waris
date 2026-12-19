'use client'

import { useState, useEffect } from 'react'
import { useLang } from '../lib/LangContext'
import { loadState, saveState } from '../lib/storage'
import Disclaimer from './Disclaimer'

interface CheckItem {
  id: string
  titleEn: string
  titleMs: string
  descEn: string
  descMs: string
  officeEn: string
  officeMs: string
  docsEn: string[]
  docsMs: string[]
}

const checklist: CheckItem[] = [
  {
    id: '1',
    titleEn: 'Obtain death certificate',
    titleMs: 'Dapatkan sijil kematian',
    descEn: 'Register the death at the National Registration Department (JPN) within 7 days of the death.',
    descMs: 'Daftarkan kematian di Jabatan Pendaftaran Negara (JPN) dalam masa 7 hari selepas kematian.',
    officeEn: 'JPN (National Registration Department)',
    officeMs: 'JPN (Jabatan Pendaftaran Negara)',
    docsEn: ['Hospital discharge/death document', 'Deceased\'s MyKad', 'Witness MyKad'],
    docsMs: ['Dokumen hospital/kematian', 'MyKad si mati', 'MyKad saksi'],
  },
  {
    id: '2',
    titleEn: 'Obtain Sijil Faraid (Faraid Certificate)',
    titleMs: 'Dapatkan Sijil Faraid',
    descEn: 'Only the Syariah Court can issue this certificate. It certifies the heirs and their shares.',
    descMs: 'Hanya Mahkamah Syariah yang boleh mengeluarkan sijil ini. Ia mengesahkan waris dan bahagian masing-masing.',
    officeEn: 'State Syariah Court',
    officeMs: 'Mahkamah Syariah Negeri',
    docsEn: ['Death certificate', 'MyKad of all heirs', 'Marriage certificate', 'Birth certificates of children'],
    docsMs: ['Sijil kematian', 'MyKad semua waris', 'Sijil perkahwinan', 'Sijil kelahiran anak-anak'],
  },
  {
    id: '3',
    titleEn: 'Determine estate administration route',
    titleMs: 'Tentukan laluan pentadbiran harta pusaka',
    descEn: 'Three routes depending on asset type and value. The Sijil Faraid does NOT by itself give authority to deal with assets.',
    descMs: 'Tiga laluan bergantung kepada jenis aset dan nilai. Sijil Faraid TIDAK dengan sendirinya memberi kuasa untuk berurusan dengan aset.',
    officeEn: 'See options below',
    officeMs: 'Lihat pilihan di bawah',
    docsEn: [],
    docsMs: [],
  },
  {
    id: '4',
    titleEn: 'Small estates (any property, ≤ RM5 million — Small Estates (Distribution) (Amendment) Act 2022, in force 15 July 2024)',
    titleMs: 'Harta pusaka kecil (semua jenis harta, ≤ RM5 juta — Akta Harta Pusaka Kecil (Pembahagian) (Pindaan) 2022, berkuat kuasa 15 Julai 2024)',
    descEn: 'For estates of movable and/or immovable property up to RM5 million, apply to JKPTG (Estate Distribution Division) through the District Land Office.',
    descMs: 'Untuk harta pusaka alih dan/atau tak alih sehingga RM5 juta, mohon ke JKPTG (Bahagian Pembahagian Pusaka) melalui Pejabat Tanah Daerah.',
    officeEn: 'District Land Office / JKPTG Estate Distribution Division',
    officeMs: 'Pejabat Tanah Daerah / JKPTG Bahagian Pembahagian Pusaka',
    docsEn: ['Death certificate', 'Sijil Faraid', 'Land title(s)', 'MyKad of heirs'],
    docsMs: ['Sijil kematian', 'Sijil Faraid', 'Geran tanah', 'MyKad waris'],
  },
  {
    id: '5',
    titleEn: 'Estates with no will, or mixed assets — Amanah Raya Berhad (ARB)',
    titleMs: 'Harta pusaka tanpa wasiat atau aset bercampur — Amanah Raya Berhad (ARB)',
    descEn: 'ARB can administer the estate on behalf of the heirs for a fee.',
    descMs: 'ARB boleh mentadbir harta pusaka bagi pihak waris dengan bayaran.',
    officeEn: 'Amanah Raya Berhad — arb.com.my',
    officeMs: 'Amanah Raya Berhad — arb.com.my',
    docsEn: ['Death certificate', 'Sijil Faraid', 'Asset list', 'MyKad of heirs'],
    docsMs: ['Sijil kematian', 'Sijil Faraid', 'Senarai aset', 'MyKad waris'],
  },
  {
    id: '6',
    titleEn: 'High Court — large or contested estates',
    titleMs: 'Mahkamah Tinggi — harta pusaka besar atau dipertikaikan',
    descEn: 'For estates above RM5 million or where heirs dispute the shares.',
    descMs: 'Untuk harta pusaka melebihi RM5 juta atau jika waris bertelingkah.',
    officeEn: 'High Court / Syariah lawyer',
    officeMs: 'Mahkamah Tinggi / peguam Syariah',
    docsEn: ['All above', 'Grant of probate/letters of administration'],
    docsMs: ['Semua di atas', 'Geran probet/surat pentadbiran'],
  },
  {
    id: '7',
    titleEn: 'EPF (KWSP) — submit nomination or distribution claim',
    titleMs: 'KWSP — hantar tuntutan penama atau pembahagian',
    descEn: 'For Muslim members, a nominee acts as administrator (wasi) and must distribute the savings under faraid — not keep them outright. Without a nomination: savings ≤ RM25,000 are paid directly to family; above that, a letter from the court/Amanah Raya is required. A Muslim nomination lapses if no claim is made within 1 year of death.',
    descMs: 'Bagi ahli Islam, penama bertindak sebagai pentadbir (wasi) dan mesti mengagihkan simpanan mengikut faraid — bukan menyimpannya untuk diri sendiri. Tanpa penama: simpanan ≤ RM25,000 dibayar terus kepada keluarga; melebihi itu, surat daripada mahkamah/Amanah Raya diperlukan. Penamaan orang Islam luput jika tiada tuntutan dalam masa 1 tahun selepas kematian.',
    officeEn: 'KWSP (EPF) — kwsp.gov.my',
    officeMs: 'KWSP — kwsp.gov.my',
    docsEn: ['Death certificate', 'Sijil Faraid', 'Heirs\' MyKad'],
    docsMs: ['Sijil kematian', 'Sijil Faraid', 'MyKad waris'],
  },
]

export default function ChecklistContent() {
  const { t, lang } = useLang()
  const [done, setDone] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setDone(loadState().checklistDone ?? {})
  }, [])

  // Estate size from the register → highlight the recommended admin route
  const [estateTotal, setEstateTotal] = useState<number | null>(null)
  useEffect(() => {
    const s = loadState()
    setEstateTotal(s.assets.filter(x => x.tag === 'in').reduce((sum, x) => sum + x.value, 0))
  }, [])

  function toggle(id: string) {
    setDone(d => {
      const next = { ...d, [id]: !d[id] }
      const s = loadState()
      saveState({ ...s, checklistDone: next })
      return next
    })
  }

  const completedCount = Object.values(done).filter(Boolean).length
  const allDone = completedCount === checklist.length

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{t.checklist.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{t.checklist.subtitle}</p>

      {/* Progress bar */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--green-dark)', fontWeight: 600, marginBottom: 6 }}>
          <span>{completedCount} / {checklist.length} {lang === 'en' ? 'steps done' : 'langkah selesai'}</span>
          <span>{Math.round(completedCount / checklist.length * 100)}%</span>
        </div>
        <div style={{ height: 10, borderRadius: 5, background: 'var(--green-pale)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 5,
            background: 'linear-gradient(90deg, var(--green-mid), var(--green-light))',
            width: `${completedCount / checklist.length * 100}%`,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </div>

      {/* Celebration when all done */}
      {allDone && (
        <div className="celebrate" style={{
          background: 'var(--green-pale)', border: '2px solid var(--green-light)',
          borderRadius: 10, padding: '1rem 1.25rem', marginBottom: '1.25rem',
          textAlign: 'center', fontWeight: 700, color: 'var(--green-dark)', fontSize: '1rem',
        }}>
          🎉 {lang === 'en'
            ? 'All steps done! You are on top of the estate process.'
            : 'Semua langkah selesai! Anda sudah menguasai proses harta pusaka.'} 🎉
        </div>
      )}

      {/* Timeline */}
      <div style={{ position: 'relative' }}>
        <div style={{
          position: 'absolute', left: 21, top: 12, bottom: 12, width: 3,
          background: 'var(--border)', borderRadius: 2,
        }} />
        {checklist.map((item, i) => {
          const isDone = !!done[item.id]
          return (
            <div
              key={item.id}
              style={{
                position: 'relative',
                background: 'white',
                border: `1px solid ${isDone ? 'var(--green-light)' : 'var(--border)'}`,
                borderRadius: 10,
                padding: '1rem 1.1rem',
                marginBottom: '0.75rem',
                marginLeft: 48,
                opacity: isDone ? 0.75 : 1,
                transition: 'opacity 0.2s',
              }}
            >
              {/* Timeline node */}
              <button
                onClick={() => toggle(item.id)}
                style={{
                  position: 'absolute', left: -48, top: 14,
                  width: 42, height: 42, borderRadius: '50%',
                  border: `3px solid ${isDone ? 'var(--green-mid)' : 'var(--border)'}`,
                  background: isDone ? 'var(--green-mid)' : 'white',
                  cursor: 'pointer',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
                aria-label={isDone ? 'mark incomplete' : 'mark done'}
                title={isDone ? 'mark incomplete' : 'mark done'}
              >
                {isDone ? '✓' : i + 1}
              </button>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, textDecoration: isDone ? 'line-through' : 'none' }}>
                {lang === 'en' ? item.titleEn : item.titleMs}
              </div>
              {estateTotal !== null && estateTotal > 0 && item.id === '4' && (
                <div style={{
                  fontSize: '0.82rem', fontWeight: 700, marginBottom: 6,
                  color: estateTotal <= 5_000_000 ? 'var(--green-dark)' : '#8B5000',
                  background: estateTotal <= 5_000_000 ? 'var(--green-pale)' : '#FFF3E0',
                  borderRadius: 6, padding: '4px 8px', display: 'inline-block',
                }}>
                  {estateTotal <= 5_000_000
                    ? (lang === 'en'
                        ? `✅ Your registered estate (RM ${estateTotal.toLocaleString('en-MY')}) fits this route`
                        : `✅ Harta terdaftar anda (RM ${estateTotal.toLocaleString('en-MY')}) menepati laluan ini`)
                    : (lang === 'en'
                        ? `⚠️ Your estate (RM ${estateTotal.toLocaleString('en-MY')}) exceeds RM5m — see the High Court route (step 6)`
                        : `⚠️ Harta anda (RM ${estateTotal.toLocaleString('en-MY')}) melebihi RM5j — lihat laluan Mahkamah Tinggi (langkah 6)`)}
                </div>
              )}
              {estateTotal !== null && estateTotal > 5_000_000 && item.id === '6' && (
                <div style={{
                  fontSize: '0.82rem', fontWeight: 700, marginBottom: 6,
                  color: '#8B5000', background: '#FFF3E0',
                  borderRadius: 6, padding: '4px 8px', display: 'inline-block',
                }}>
                  {lang === 'en'
                    ? `👉 Recommended for your estate (RM ${estateTotal.toLocaleString('en-MY')})`
                    : `👉 Disyorkan untuk harta anda (RM ${estateTotal.toLocaleString('en-MY')})`}
                </div>
              )}
              <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {lang === 'en' ? item.descEn : item.descMs}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--green-dark)', fontWeight: 600, marginBottom: 4 }}>
                🏢 {lang === 'en' ? item.officeEn : item.officeMs}
              </div>
              {(lang === 'en' ? item.docsEn : item.docsMs).length > 0 && (
                <ul style={{ margin: '4px 0 0', paddingLeft: '1.2rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {(lang === 'en' ? item.docsEn : item.docsMs).map((d: string, j: number) => (
                    <li key={j}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      <Disclaimer />
    </div>
  )
}
