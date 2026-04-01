'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function Dashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getProfile()
  }, [])

  const getProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/signin')
      return
    }
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) setProfile(data)
    setLoading(false)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/signin')
  }

  if (loading) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: 'var(--theme-bg-contrast)', fontFamily: 'Playfair Display, serif' }}>Consulting the Lady Whistledown archives...</div>
      </div>
    )
  }

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        <div className="dynamic-card animated-drift" style={{ borderRadius: '2rem', padding: '3rem', marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '3rem', color: 'var(--theme-text-main)', marginBottom: '0.5rem' }}>
              Welcome, {profile?.username || 'Dear Poet'}
            </h1>
            <p style={{ color: 'var(--theme-text-main)', opacity: 0.8, fontSize: '1.25rem', fontStyle: 'italic' }}>
              Your private writing chamber awaits
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            {profile?.username && (
              <Link href={`/profile/${profile.username}`} className="btn-primary" style={{ padding: '0.75rem 1.5rem', background: 'var(--theme-text-royal)', color: 'white', borderRadius: '2rem', textDecoration: 'none', fontFamily: 'Playfair Display, serif', fontWeight: 'bold' }}>
                👤 Public Profile
              </Link>
            )}
            <button onClick={handleSignOut} style={{ padding: '0.75rem 1.5rem', background: 'transparent', border: '2px solid var(--theme-text-royal)', borderRadius: '2rem', color: 'var(--theme-text-royal)', fontFamily: 'Playfair Display, serif', cursor: 'pointer', fontWeight: 'bold' }}>
              🚪 Take Leave
            </button>
          </div>
        </div>

        {/* Action Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          
          <Link href="/compose" style={{ textDecoration: 'none' }}>
            <div className="dynamic-card" style={{ borderRadius: '2rem', padding: '2.5rem', textAlign: 'center', transition: 'transform 0.3s', cursor: 'pointer' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🪶</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', color: 'var(--theme-text-royal)', marginBottom: '0.5rem' }}>Compose Verse</h3>
              <p style={{ color: 'var(--theme-text-main)' }}>Pen new poetry for the Society or start a collaboration.</p>
            </div>
          </Link>

          <Link href="/archives" style={{ textDecoration: 'none' }}>
            <div className="dynamic-card" style={{ borderRadius: '2rem', padding: '2.5rem', textAlign: 'center', transition: 'transform 0.3s', cursor: 'pointer' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🗝️</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', color: 'var(--theme-text-royal)', marginBottom: '0.5rem' }}>My Archives</h3>
              <p style={{ color: 'var(--theme-text-main)' }}>Review your private drafts and unread collaborations.</p>
            </div>
          </Link>

          <Link href="/public-archives" style={{ textDecoration: 'none' }}>
            <div className="dynamic-card" style={{ borderRadius: '2rem', padding: '2.5rem', textAlign: 'center', transition: 'transform 0.3s', cursor: 'pointer' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏛️</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', color: 'var(--theme-text-royal)', marginBottom: '0.5rem' }}>Public Archives</h3>
              <p style={{ color: 'var(--theme-text-main)' }}>Peruse open collaborations from the entire Society.</p>
            </div>
          </Link>

          <Link href="/browse" style={{ textDecoration: 'none' }}>
            <div className="dynamic-card" style={{ borderRadius: '2rem', padding: '2.5rem', textAlign: 'center', cursor: 'pointer' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👑</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', color: 'var(--theme-text-royal)', marginBottom: '0.5rem' }}>Browse Treasury</h3>
              <p style={{ color: 'var(--theme-text-main)' }}>Discover completed masterpieces from fellow poets.</p>
            </div>
          </Link>

        </div>

      </div>
    </div>
  )
}