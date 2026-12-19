'use client'

import { useLang } from '../lib/LangContext'

export default function Disclaimer() {
  const { t } = useLang()
  return (
    <div
      style={{
        background: '#FFF8E1',
        border: '1px solid #F0C040',
        borderRadius: 8,
        padding: '12px 16px',
        fontSize: '0.82rem',
        color: '#5A4A00',
        marginTop: '1.5rem',
        lineHeight: 1.5,
      }}
    >
      ⚠️ {t.disclaimer}
    </div>
  )
}
