import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Waris — Malaysian Islamic Inheritance',
  description: 'Understand and organise inheritance under faraid, hibah and wasiat for Malaysian Muslim families.',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#1B4332',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('serviceWorker' in navigator) { window.addEventListener('load', function() { navigator.serviceWorker.register('/sw.js').catch(function() {}) }) }`,
          }}
        />
      </body>
    </html>
  )
}
