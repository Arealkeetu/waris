'use client'

import { useEffect, useRef } from 'react'
import { LangProvider } from '../lib/LangContext'
import Nav from './Nav'
import { loadState, onStateChange } from '../lib/storage'
import { bootstrapFromCloud, pushState } from '../lib/cloud'

export default function PageShell({ children }: { children: React.ReactNode }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Pull cloud state on first mount (only when local data is empty)
  useEffect(() => {
    bootstrapFromCloud()
  }, [])

  // Push to cloud (debounced) whenever the app state is saved
  useEffect(() => {
    const unsubscribe = onStateChange(state => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        pushState(state)
      }, 800)
    })
    return () => {
      unsubscribe()
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <LangProvider>
      <Nav />
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '1.5rem 1rem 4rem' }}>
        {children}
      </main>
    </LangProvider>
  )
}
