'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useLang } from '../lib/LangContext'
import { loadState, saveState } from '../lib/storage'

export default function Nav() {
  const { t, lang, setLang } = useLang()
  const path = usePathname()
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const d = loadState().dark ?? false
    setDark(d)
    document.body.classList.toggle('dark', d)
  }, [])

  function toggleDark() {
    const next = !dark
    setDark(next)
    document.body.classList.toggle('dark', next)
    const s = loadState()
    saveState({ ...s, dark: next })
  }

  const links = [
    { href: '/calculator', label: t.nav.calculator },
    { href: '/assets', label: t.nav.assets },
    { href: '/checklist', label: t.nav.checklist },
    { href: '/hibah', label: t.nav.hibah },
    { href: '/learn', label: t.nav.learn },
    { href: '/ask', label: t.nav.ask },
  ]

  return (
    <nav
      className="header-pattern text-white no-print"
      style={{ backgroundColor: 'var(--green-dark)' }}
    >
      {/* Top bar */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '1rem 1rem 0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link href="/" style={{ textDecoration: 'none', color: 'white' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              🌙 {t.appName}
            </span>
          </Link>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              onClick={toggleDark}
              aria-label="toggle dark mode"
              title="Dark mode"
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                borderRadius: 6,
                padding: '4px 10px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'ms' : 'en')}
              style={{
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                borderRadius: 6,
                padding: '4px 12px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
            >
              {t.langToggle}
            </button>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 0.5rem' }}>
        <div style={{ display: 'flex', overflowX: 'auto', gap: 4, paddingBottom: 0 }}>
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '8px 12px',
                fontSize: '0.85rem',
                fontWeight: path === l.href ? 700 : 400,
                borderBottom: path === l.href ? '3px solid #52B788' : '3px solid transparent',
                whiteSpace: 'nowrap',
                opacity: path === l.href ? 1 : 0.8,
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
