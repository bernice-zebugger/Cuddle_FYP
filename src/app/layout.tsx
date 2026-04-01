import type { Metadata } from 'next'
import './globals.css'
import Sparkles from '@/components/Sparkles'
import ThemeSwitcher from '@/components/ThemeSwitcher'
import Navigation from '@/components/Navigation'

export const metadata: Metadata = {
  title: 'The Regency Poetry Society',
  description: 'Where words dance like candlelight',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <Navigation />
        <Sparkles />
        <ThemeSwitcher />
        {children}
      </body>
    </html>
  )
}