'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { type Lang, strings } from './i18n'
import { loadState, saveState } from './storage'

// Use a mapped type so both en and ms are assignable
type AnyStrings = (typeof strings)['en'] | (typeof strings)['ms']

interface LangContextType {
  lang: Lang
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
  setLang: (l: Lang) => void
}

const LangContext = createContext<LangContextType>({
  lang: 'en',
  t: strings.en,
  setLang: () => {},
})

export type { AnyStrings }

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const state = loadState()
    setLangState(state.lang)
  }, [])

  function setLang(l: Lang) {
    setLangState(l)
    const state = loadState()
    saveState({ ...state, lang: l })
  }

  return (
    <LangContext.Provider value={{ lang, t: strings[lang], setLang }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
