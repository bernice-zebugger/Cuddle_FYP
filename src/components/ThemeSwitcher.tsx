'use client'

import { useEffect, useState } from 'react'

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState('original')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('society-theme') || 'original'
    setTheme(saved)
    document.documentElement.setAttribute('data-theme', saved)
  }, [])

  const changeTheme = (newTheme: string) => {
    setTheme(newTheme)
    localStorage.setItem('society-theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    setOpen(false)
  }

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999 }}>
      {/* Popout menu */}
      <div style={{ 
        position: 'absolute', 
        bottom: '100%', 
        right: '0', 
        marginBottom: '1rem',
        display: 'flex', 
        flexDirection: 'column', 
        gap: '0.75rem', 
        background: 'var(--theme-card)', 
        padding: open ? '1rem' : '0', 
        borderRadius: '1.5rem', 
        boxShadow: open ? '0 10px 30px rgba(0,0,0,0.2)' : 'none', 
        border: open ? '2px solid var(--theme-border)' : 'none',
        maxHeight: open ? '300px' : '0px',
        opacity: open ? 1 : 0,
        overflow: 'hidden',
        transition: 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        transformOrigin: 'bottom right',
        transform: open ? 'scale(1)' : 'scale(0.5)'
      }}>
        
        <button 
          onClick={() => changeTheme('original')} 
          style={{ width: '45px', height: '45px', borderRadius: '50%', border: theme === 'original' ? '2px solid var(--theme-text-royal)' : 'none', background: 'linear-gradient(135deg, #ffeef7, #f5e7a1)', cursor: 'pointer', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s' }}
          title="Original Theme"
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          👑
        </button>

        <button 
          onClick={() => changeTheme('araminta')} 
          style={{ width: '45px', height: '45px', borderRadius: '50%', border: theme === 'araminta' ? '2px solid var(--theme-text-royal)' : 'none', background: 'linear-gradient(135deg, #120015, #1a0f2e)', cursor: 'pointer', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s' }}
          title="Araminta (Dark Mode)"
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          🕷️
        </button>

        <button 
          onClick={() => changeTheme('bridgerton')} 
          style={{ width: '45px', height: '45px', borderRadius: '50%', border: theme === 'bridgerton' ? '2px solid var(--theme-text-royal)' : 'none', background: 'linear-gradient(135deg, #d8e8ff, #f0e9ff)', cursor: 'pointer', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s' }}
          title="Bridgerton (Pastel)"
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          🪶
        </button>

      </div>

      {/* Main Toggle Button */}
      <button 
        onClick={() => setOpen(!open)}
        style={{ 
          width: '60px', height: '60px', borderRadius: '50%', 
          border: '3px solid var(--theme-border)', 
          background: 'var(--theme-bg)', 
          cursor: 'pointer', fontSize: '2rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          transition: 'all 0.3s ease',
          transform: open ? 'rotate(45deg)' : 'rotate(0deg)'
        }}
        onMouseEnter={e => e.currentTarget.style.transform = open ? 'rotate(45deg) scale(1.1)' : 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = open ? 'rotate(45deg) scale(1)' : 'scale(1)'}
      >
        {theme === 'araminta' ? '🕷️' : theme === 'bridgerton' ? '🪶' : '👑'}
      </button>

    </div>
  )
}
