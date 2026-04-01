'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useState, useEffect } from 'react'

export default function Navigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Automatically close drop-panel upon route shifts
  useEffect(() => { setOpen(false) }, [pathname])

  if (pathname === '/') return null

  return (
    <div 
      style={{ position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 1000 }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button 
        onClick={() => setOpen(!open)} 
        className="btn-primary"
        style={{ 
          background: 'var(--theme-card)', 
          width: '3.5rem', 
          height: '3.5rem', 
          borderRadius: '50%', 
          border: '2px solid var(--theme-border)', 
          fontSize: '1.8rem', 
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--theme-text-royal)',
          boxShadow: open ? '0 0 25px 8px var(--theme-glow-main)' : '0 0 10px 2px rgba(0,0,0,0.1)'
        }}
      >
        📖
      </button>

      {open && (
        <div className="dynamic-card animated-drift" style={{ 
          position: 'absolute', 
          top: '4.5rem', 
          right: 0, 
          padding: '1.5rem', 
          borderRadius: '1.5rem', 
          border: '2px solid var(--theme-border)', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '1rem', 
          minWidth: '220px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
        }}>
          <h4 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--theme-text-royal)', fontSize: '1.2rem', marginBottom: '0.5rem', borderBottom: '1px solid var(--theme-border)', paddingBottom: '0.5rem' }}>
            Book Index
          </h4>
          
          <Link href="/dashboard" style={{ color: 'var(--theme-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', transition: 'color 0.2s' }}>🏛️ Chambers</Link>
          <Link href="/compose" style={{ color: 'var(--theme-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', transition: 'color 0.2s' }}>🪶 Compose</Link>
          <Link href="/browse" style={{ color: 'var(--theme-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', transition: 'color 0.2s' }}>👑 Treasury</Link>
          <Link href="/archives" style={{ color: 'var(--theme-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', transition: 'color 0.2s' }}>🗝️ My Archives</Link>
          <Link href="/public-archives" style={{ color: 'var(--theme-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.1rem', transition: 'color 0.2s' }}>📜 Public Archives</Link>
        </div>
      )}
    </div>
  )
}
