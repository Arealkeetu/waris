'use client'

import { useState, useEffect } from 'react'
import { useLang } from '../lib/LangContext'
import Disclaimer from './Disclaimer'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function AskContent() {
  const { t, lang } = useLang()
  const a = t.ask

  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Pick up a pre-filled question from the calculator's unsupported case
  useEffect(() => {
    const prefill = sessionStorage.getItem('waris_ask_prefill')
    if (prefill) {
      sessionStorage.removeItem('waris_ask_prefill')
      setQuestion(prefill)
    }
  }, [])

  async function ask() {
    const q = question.trim()
    if (!q || loading) return
    setQuestion('')
    setError(null)
    const next: Message[] = [...messages, { role: 'user', content: q }]
    setMessages(next)
    setLoading(true)
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`)
      setMessages([...next, { role: 'assistant', content: data.answer }])
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  const suggestions = lang === 'en'
    ? [
        'What is the difference between hibah and wasiat?',
        'My father died without a will. What is the first step?',
        'Is my EPF nomination enough for my family?',
      ]
    : [
        'Apakah perbezaan antara hibah dan wasiat?',
        'Bapa saya meninggal tanpa wasiat. Apakah langkah pertama?',
        'Adakah penamaan KWSP saya cukup untuk keluarga saya?',
      ]

  return (
    <div>
      <h1 style={{ marginBottom: '0.25rem' }}>🤖 {a.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>{a.subtitle}</p>

      {/* Chat area */}
      <div style={{ marginTop: '1.25rem' }}>
        {messages.length === 0 && (
          <div style={{
            background: 'white', border: '1px solid var(--border)', borderRadius: 10,
            padding: '1.25rem', textAlign: 'center',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>💬</div>
            <div style={{ fontWeight: 600, marginBottom: 10 }}>{a.emptyTitle}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 420, margin: '0 auto' }}>
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => { setQuestion(s) }}
                  className="card-hover"
                  style={{
                    padding: '10px 14px', borderRadius: 8,
                    border: '1px solid var(--border)', background: 'var(--green-pale)',
                    cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text)', textAlign: 'left',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div
            key={i}
            className="slide-in"
            style={{
              maxWidth: '92%',
              marginLeft: m.role === 'user' ? 'auto' : 0,
              marginBottom: 10,
              background: m.role === 'user' ? 'var(--green-pale)' : 'white',
              border: `1px solid ${m.role === 'user' ? 'var(--green-light)' : 'var(--border)'}`,
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: '0.95rem',
              lineHeight: 1.55,
              whiteSpace: 'pre-wrap',
            }}
          >
            {m.content}
          </div>
        ))}

        {loading && (
          <div style={{
            display: 'inline-block', background: 'white', border: '1px solid var(--border)',
            borderRadius: 10, padding: '10px 14px', fontSize: '0.9rem', color: 'var(--text-muted)',
          }}>
            {a.thinking} <span className="dots">…</span>
          </div>
        )}

        {error && (
          <div style={{
            background: '#FFF3E0', border: '1px solid #F0A000', borderRadius: 8,
            padding: '10px 14px', fontSize: '0.88rem', color: '#5A3800', marginBottom: 10,
          }}>
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }} className="no-print">
        <input
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') ask() }}
          placeholder={a.placeholder}
          disabled={loading}
          style={{
            flex: 1, padding: '12px 14px', borderRadius: 10,
            border: '1px solid var(--border)', fontSize: '1rem', background: 'white', color: 'var(--text)',
          }}
        />
        <button
          onClick={ask}
          disabled={loading || !question.trim()}
          style={{
            padding: '12px 20px', borderRadius: 10, border: 'none',
            background: 'var(--green-mid)', color: 'white', fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer', fontSize: '1rem',
          }}
        >
          {loading ? '…' : '➤'}
        </button>
      </div>

      <Disclaimer />
    </div>
  )
}
