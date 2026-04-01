'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function Register() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username,
        }
      }
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        username: username,
      })

      if (profileError) {
        setError(profileError.message)
      } else {
        router.push('/dashboard')
      }
    }
    setLoading(false)
  }

  return (
    <div 
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'linear-gradient(135deg, #ffeef7 0%, #fdfcfd 50%, #d8e8ff 100%)',
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box'
      }}
    >
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '400px',
        height: '400px',
        background: 'linear-gradient(to bottom right, rgba(255, 192, 203, 0.4), transparent)',
        borderBottomRightRadius: '100%',
        filter: 'blur(40px)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: '400px',
        height: '400px',
        background: 'linear-gradient(to top left, rgba(173, 216, 230, 0.4), transparent)',
        borderTopLeftRadius: '100%',
        filter: 'blur(40px)',
        pointerEvents: 'none'
      }} />

      <div 
        style={{
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '2rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8) inset',
          border: '2px solid rgba(255, 255, 255, 0.9)',
          padding: '3rem',
          width: '100%',
          maxWidth: '500px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          boxSizing: 'border-box'
        }}
      >
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>💌</div>
        <h2 
          style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '2.5rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
            background: 'linear-gradient(135deg, #800020 0%, #d4af37 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
        >
          Join the Society
        </h2>
        <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1.125rem' }}>
          Choose your literary identity
        </p>

        {error && (
          <div style={{
            marginBottom: '1.5rem',
            padding: '1rem',
            background: '#fee',
            color: '#c00',
            borderRadius: '0.75rem',
            fontSize: '1rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#333', marginBottom: '0.5rem', fontSize: '1rem' }}>
              Nom de Plume (Username)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., Lady Whistledown"
              required
              style={{
                width: '100%',
                padding: '1rem 1.25rem',
                fontSize: '1.125rem',
                borderRadius: '1rem',
                border: '2px solid rgba(212, 175, 55, 0.3)',
                background: 'rgba(255, 255, 255, 0.8)',
                fontFamily: 'Quicksand, sans-serif',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#333', marginBottom: '0.5rem', fontSize: '1rem' }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{
                width: '100%',
                padding: '1rem 1.25rem',
                fontSize: '1.125rem',
                borderRadius: '1rem',
                border: '2px solid rgba(212, 175, 55, 0.3)',
                background: 'rgba(255, 255, 255, 0.8)',
                fontFamily: 'Quicksand, sans-serif',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ display: 'block', fontWeight: 600, color: '#333', marginBottom: '0.5rem', fontSize: '1rem' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              required
              style={{
                width: '100%',
                padding: '1rem 1.25rem',
                fontSize: '1.125rem',
                borderRadius: '1rem',
                border: '2px solid rgba(212, 175, 55, 0.3)',
                background: 'rgba(255, 255, 255, 0.8)',
                fontFamily: 'Quicksand, sans-serif',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1.25rem',
              fontSize: '1.25rem',
              fontFamily: 'Playfair Display, serif',
              fontWeight: 600,
              borderRadius: '9999px',
              background: loading ? '#ccc' : 'linear-gradient(135deg, #800020 0%, #a00030 100%)',
              color: 'white',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: '0 10px 25px -5px rgba(128, 0, 32, 0.4)',
              marginTop: '0.5rem'
            }}
          >
            {loading ? 'Sending invitation...' : 'Request Invitation'}
          </button>
        </form>

        <p style={{ marginTop: '2rem', color: '#666', fontSize: '1rem' }}>
          Already a member?{' '}
          <Link href="/auth/signin" style={{ color: '#800020', fontWeight: 700, textDecoration: 'none' }}>
            Enter the salon
          </Link>
        </p>
      </div>
    </div>
  )
}