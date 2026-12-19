'use client'

import { useState } from 'react'
import { useLang } from '../lib/LangContext'

interface Question {
  qEn: string
  qMs: string
  options: { en: string; ms: string }[]
  correct: number
  explanationEn: string
  explanationMs: string
}

const questions: Question[] = [
  {
    qEn: 'A man dies leaving a wife, 1 son and 1 daughter. What is the wife\'s share?',
    qMs: 'Seorang lelaki meninggal dunia meninggalkan isteri, 1 anak lelaki dan 1 anak perempuan. Apakah bahagian isteri?',
    options: [
      { en: '1/4', ms: '1/4' },
      { en: '1/8', ms: '1/8' },
      { en: '1/2', ms: '1/2' },
      { en: '1/3', ms: '1/3' },
    ],
    correct: 1,
    explanationEn: 'When there are children, a wife gets 1/8 (Quran 4:12). The remaining 7/8 goes to the children, with each son getting twice a daughter\'s share.',
    explanationMs: 'Apabila ada anak, isteri mendapat 1/8 (Quran 4:12). Baki 7/8 pergi kepada anak-anak, dengan anak lelaki mendapat dua kali ganda bahagian anak perempuan.',
  },
  {
    qEn: 'What is the maximum allowed by wasiat (will) under Islamic law?',
    qMs: 'Apakah had maksimum yang dibenarkan oleh wasiat di bawah undang-undang Islam?',
    options: [
      { en: 'Half the estate', ms: 'Separuh harta pusaka' },
      { en: 'One-third of the estate', ms: 'Satu pertiga harta pusaka' },
      { en: 'One-quarter of the estate', ms: 'Satu perempat harta pusaka' },
      { en: 'The whole estate', ms: 'Keseluruhan harta pusaka' },
    ],
    correct: 1,
    explanationEn: 'A Muslim may only bequeath up to one-third (1/3) of the net estate by wasiat. The other two-thirds must go to legal heirs under faraid.',
    explanationMs: 'Seorang Muslim hanya boleh mewasiatkan sehingga satu pertiga (1/3) daripada harta pusaka bersih. Dua pertiga lagi mesti pergi kepada waris yang sah di bawah faraid.',
  },
  {
    qEn: 'Which office issues the Sijil Faraid (Faraid Certificate)?',
    qMs: 'Pejabat manakah yang mengeluarkan Sijil Faraid?',
    options: [
      { en: 'The High Court', ms: 'Mahkamah Tinggi' },
      { en: 'Amanah Raya Berhad', ms: 'Amanah Raya Berhad' },
      { en: 'The Syariah Court', ms: 'Mahkamah Syariah' },
      { en: 'The National Registration Department (JPN)', ms: 'Jabatan Pendaftaran Negara (JPN)' },
    ],
    correct: 2,
    explanationEn: 'Only the Syariah Court can issue the Sijil Faraid. It certifies who the heirs are and their shares — but it does not by itself give authority to deal with the assets.',
    explanationMs: 'Hanya Mahkamah Syariah yang boleh mengeluarkan Sijil Faraid. Ia mengesahkan siapa waris dan bahagian mereka — tetapi ia tidak dengan sendirinya memberi kuasa untuk berurusan dengan aset.',
  },
  {
    qEn: 'Is EPF (KWSP) treated as part of the estate for faraid purposes?',
    qMs: 'Adakah KWSP dianggap sebahagian daripada harta pusaka untuk tujuan faraid?',
    options: [
      { en: 'No — it always goes to the nominee', ms: 'Tidak — ia sentiasa pergi kepada penama' },
      { en: 'Yes — when there is no valid nomination', ms: 'Ya — apabila tiada penama yang sah' },
      { en: 'No — EPF is never part of the estate', ms: 'Tidak — KWSP tidak pernah menjadi sebahagian daripada harta pusaka' },
      { en: 'Only if the amount is above RM50,000', ms: 'Hanya jika jumlahnya melebihi RM50,000' },
    ],
    correct: 1,
    explanationEn: 'EPF savings are distributed under faraid when there is no valid nomination. Note: for Muslim members, even with a nomination the nominee is only an administrator (wasi) who must distribute the savings under faraid. Keep your EPF nomination up to date.',
    explanationMs: 'Simpanan KWSP diagihkan mengikut faraid apabila tiada penama yang sah. Nota: bagi ahli Islam, walaupun ada penama, penama hanya bertindak sebagai pentadbir (wasi) yang mesti mengagihkan simpanan mengikut faraid. Pastikan penama KWSP anda sentiasa dikemaskini.',
  },
  {
    qEn: 'A father and mother both survive the deceased who also has 1 son. What is the father\'s share?',
    qMs: 'Bapa dan ibu kedua-duanya masih hidup manakala si mati juga mempunyai 1 anak lelaki. Apakah bahagian bapa?',
    options: [
      { en: '1/4', ms: '1/4' },
      { en: '1/3', ms: '1/3' },
      { en: '1/6', ms: '1/6' },
      { en: 'All the residue', ms: 'Semua baki' },
    ],
    correct: 2,
    explanationEn: 'When a child (especially a son) exists, both father and mother each receive a fixed share of 1/6 (Quran 4:11). The son takes the residue.',
    explanationMs: 'Apabila terdapat anak (terutamanya anak lelaki), bapa dan ibu masing-masing menerima bahagian tetap 1/6 (Quran 4:11). Anak lelaki mengambil baki.',
  },
]

export default function LearnContent() {
  const { t, lang } = useLang()
  const l = t.learn

  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const q = questions[current]

  function choose(i: number) {
    if (answered) return
    setSelected(i)
    setAnswered(true)
    if (i === q.correct) setScore(s => s + 1)
  }

  function next() {
    if (current + 1 >= questions.length) {
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  function restart() {
    setCurrent(0); setSelected(null); setAnswered(false); setScore(0); setFinished(false)
  }

  if (finished) {
    const pct = Math.round(score / questions.length * 100)
    return (
      <div>
        <h1>{l.title}</h1>
        <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 12, padding: '2rem', textAlign: 'center', marginTop: '1rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '📖'}
          </div>
          <h2 style={{ margin: '0 0 0.5rem' }}>{l.score}: {score} / {questions.length}</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 1.5rem' }}>
            {pct >= 80
              ? (lang === 'en' ? 'Excellent! You have a solid understanding of faraid.' : 'Cemerlang! Anda memahami faraid dengan baik.')
              : pct >= 60
              ? (lang === 'en' ? 'Good effort! Review the questions you missed.' : 'Usaha yang baik! Semak soalan yang anda tersalah.')
              : (lang === 'en' ? 'Keep learning — faraid takes practice.' : 'Teruskan belajar — faraid memerlukan amalan.')}
          </p>
          <button
            onClick={restart}
            style={{ padding: '12px 28px', borderRadius: 8, border: 'none', background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer' }}
          >
            {l.restart}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>{l.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{l.subtitle}</p>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 6, marginBottom: '1.5rem' }}>
        {questions.map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1, height: 6, borderRadius: 3,
              background: i < current ? 'var(--green-light)' : i === current ? 'var(--green-mid)' : 'var(--border)',
            }}
          />
        ))}
      </div>

      <div style={{ background: 'white', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{ fontSize: '1.6rem' }}>
            {[' 👨‍👩‍👧‍👦 ', ' 📜 ', ' 🏛️ ', ' 💰 ', ' 👨‍👩‍👦 '][current] }
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {lang === 'en' ? `Question ${current + 1} of ${questions.length}` : `Soalan ${current + 1} daripada ${questions.length}`}
          </div>
        </div>
        <h2 style={{ marginTop: 0, fontSize: '1.05rem', lineHeight: 1.5 }}>
          {lang === 'en' ? q.qEn : q.qMs}
        </h2>

        <div style={{ display: 'grid', gap: 8, marginTop: '1rem' }}>
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correct
            const isSelected = i === selected
            let bg = 'white'
            let border = 'var(--border)'
            if (answered) {
              if (isCorrect) { bg = '#E8F8F0'; border = '#27AE60' }
              else if (isSelected && !isCorrect) { bg = '#FFF0F0'; border = '#E74C3C' }
            } else if (isSelected) {
              bg = 'var(--green-pale)'; border = 'var(--green-mid)'
            }
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={answered}
                style={{
                  padding: '12px 14px', borderRadius: 8, border: `2px solid ${border}`,
                  background: bg, cursor: answered ? 'default' : 'pointer',
                  textAlign: 'left', fontSize: '0.95rem', lineHeight: 1.4, transition: 'all 0.15s',
                  fontWeight: isSelected || (answered && isCorrect) ? 700 : 400,
                }}
              >
                {lang === 'en' ? opt.en : opt.ms}
              </button>
            )
          })}
        </div>

        {/* Explanation */}
        {answered && (
          <div className="slide-in" style={{
            marginTop: '1.25rem',
            background: selected === q.correct ? '#E8F8F0' : '#FFF3E0',
            border: `1px solid ${selected === q.correct ? '#27AE60' : '#F0A000'}`,
            borderRadius: 8, padding: '12px 14px', fontSize: '0.9rem', lineHeight: 1.5,
          }}>
            <strong>{selected === q.correct ? `🎉 ${l.correct}` : `💡 ${l.wrong}`}</strong>{' '}
            {lang === 'en' ? q.explanationEn : q.explanationMs}
          </div>
        )}

        {answered && (
          <button
            onClick={next}
            style={{ marginTop: '1rem', width: '100%', padding: '12px', borderRadius: 8, border: 'none', background: 'var(--green-mid)', color: 'white', fontWeight: 700, cursor: 'pointer' }}
          >
            {current + 1 >= questions.length ? l.finish : l.next}
          </button>
        )}
      </div>

      <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        {l.score}: {score} / {current + (answered ? 1 : 0)}
      </div>
    </div>
  )
}
