'use client'

import { useRouter } from 'next/navigation'

export default function BackButton() {
  const router = useRouter()

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 2) {
      router.back()
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <button
      onClick={handleBack}
      style={{
        position: 'fixed',
        top: '2rem',
        left: '2rem',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.75rem 1.25rem',
        background: 'rgba(255,255,255,0.9)',
        backdropFilter: 'blur(10px)',
        border: '2px solid #d4af37',
        borderRadius: '9999px',
        color: '#800020',
        fontFamily: 'Playfair Display, serif',
        fontSize: '1rem',
        fontWeight: 600,
        cursor: 'pointer',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateX(-4px)'
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateX(0)'
        e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
      }}
    >
      <span style={{ fontSize: '1.25rem' }}>←</span>
      <span>Back</span>
    </button>
  )
}