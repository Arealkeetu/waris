import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Waris — Malaysian Islamic Inheritance',
  description: 'Understand and organise inheritance under faraid, hibah and wasiat for Malaysian Muslim families.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
