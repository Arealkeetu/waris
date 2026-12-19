'use client'

import Link from 'next/link'
import { useLang } from '../lib/LangContext'

export default function HomeContent() {
  const { t, lang } = useLang()

  const cards = [
    {
      href: '/calculator', emoji: '⚖️', label: t.nav.calculator,
      desc: lang === 'en' ? 'Calculate exact faraid shares' : 'Kira bahagian faraid yang tepat',
    },
    {
      href: '/assets', emoji: '🏠', label: t.nav.assets,
      desc: lang === 'en' ? 'List and tag your assets' : 'Senaraikan dan tandakan aset anda',
    },
    {
      href: '/checklist', emoji: '✅', label: t.nav.checklist,
      desc: lang === 'en' ? 'What to do after a death' : 'Apa yang perlu dilakukan selepas kematian',
    },
    {
      href: '/hibah', emoji: '📜', label: t.nav.hibah,
      desc: lang === 'en' ? 'Check hibah and wasiat rules' : 'Semak peraturan hibah dan wasiat',
    },
    {
      href: '/learn', emoji: '📚', label: t.nav.learn,
      desc: lang === 'en' ? 'Learn with 5 scenarios' : 'Belajar dengan 5 senario',
    },
    {
      href: '/ask', emoji: '🤖', label: t.nav.ask,
      desc: lang === 'en' ? 'Ask the AI assistant (Nebius)' : 'Tanya pembantu AI (Nebius)',
    },
  ]

  return (
    <div>
      {/* Hero */}
      <div
        className="header-pattern"
        style={{
          borderRadius: 12,
          padding: '2rem 1.5rem',
          marginBottom: '2rem',
          color: 'white',
        }}
      >
        <h1 style={{ color: 'white', fontSize: '2rem', margin: '0 0 0.5rem' }}>
          🌙 {t.appName}
        </h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: '1.05rem' }}>
          {t.appTagline}
        </p>
      </div>

      {/* Nav cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        {cards.map(c => (
          <Link
            key={c.href}
            href={c.href}
            className="card-hover"
            style={{
              display: 'block',
              background: 'white',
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

      {/* Disclaimer */}
      <div
        style={{
          background: '#FFF8E1',
          border: '1px solid #F0C040',
          borderRadius: 8,
          padding: '12px 16px',
          fontSize: '0.82rem',
          color: '#5A4A00',
          marginTop: '2rem',
          lineHeight: 1.5,
        }}
      >
        ⚠️ {t.disclaimer}
      </div>
    </div>
  )
}
