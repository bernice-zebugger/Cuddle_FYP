'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function Archives() {
  const [privateDrafts, setPrivateDrafts] = useState<any[]>([])
  const [publicDrafts, setPublicDrafts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDrafts()
  }, [])

  const fetchDrafts = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('poems')
      .select('*, profiles(username), stanzas(content)')
      .eq('author_id', user.id)
      .in('status', ['private_draft', 'public_draft'])
      .order('created_at', { ascending: false })

    if (data) {
      setPrivateDrafts(data.filter(p => p.status === 'private_draft'))
      setPublicDrafts(data.filter(p => p.status === 'public_draft'))
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: 'var(--theme-bg-contrast)', fontFamily: 'Playfair Display, serif' }}>Unlocking the vault...</div>
      </div>
    )
  }

  const renderGrid = (poems: any[]) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem', marginBottom: '4rem' }}>
      {poems.map((poem) => (
        <Link key={poem.id} href={`/poem/${poem.id}`} style={{ textDecoration: 'none' }}>
          <div className="dynamic-card" style={{ borderRadius: '1.5rem', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%' }}>
            
            {/* Cover Image */}
            <div style={{ width: '100%', height: '220px', background: poem.cover_image_url ? `url(${poem.cover_image_url}) center/cover` : 'var(--theme-border)', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', background: 'rgba(230, 247, 240, 0.95)', color: '#0a4a3a' }}>
                ✎ {poem.status === 'private_draft' ? 'Private' : 'Public'}
              </div>
              {poem.genre && (
                <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', padding: '0.4rem 1rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(0,0,0,0.6)', color: 'white', backdropFilter: 'blur(4px)' }}>
                  {poem.genre.toUpperCase()}
                </div>
              )}
            </div>

            {/* Details */}
            <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--theme-text-royal)', marginBottom: '0.5rem' }}>
                {poem.title}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span>✍️</span>
                <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-main)' }}>{poem.profiles?.username}</p>
              </div>
              {poem.stanzas && poem.stanzas.length > 0 && (
                <p style={{ color: 'var(--theme-text-main)', opacity: 0.8, fontSize: '1rem', fontStyle: 'italic', marginBottom: '1rem', flex: 1 }}>
                  "{poem.stanzas[0].content.replace(/<[^>]+>/g, '').substring(0, 80)}..."
                </p>
              )}
              <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--theme-border)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-main)', opacity: 0.8, fontStyle: 'italic' }}>
                  Scribed on {new Date(poem.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

          </div>
        </Link>
      ))}
    </div>
  )

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '3rem 2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
        
        <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--theme-bg-contrast)', textDecoration: 'none', marginBottom: '2rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
          ← Back to Chambers
        </Link>
        
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🗝️</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 700, color: 'var(--theme-bg-contrast)', marginBottom: '1rem' }}>
            The Private Archives
          </h1>
          <p style={{ color: 'var(--theme-bg-contrast)', opacity: 0.8, fontSize: '1.25rem', fontStyle: 'italic', fontFamily: 'Playfair Display, serif' }}>
            Your inner sanctum of unfinished compositions and public collaborations
          </p>
        </div>

        {privateDrafts.length > 0 && (
          <div style={{ marginBottom: '4rem' }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--theme-bg-contrast)', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--theme-text-royal)' }}>
              Private Manuscripts
            </h2>
            {renderGrid(privateDrafts)}
          </div>
        )}

        {publicDrafts.length > 0 && (
          <div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--theme-bg-contrast)', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--theme-text-royal)' }}>
              Public Collaborations
            </h2>
            {renderGrid(publicDrafts)}
          </div>
        )}

        {privateDrafts.length === 0 && publicDrafts.length === 0 && (
          <div className="dynamic-card animated-drift" style={{ borderRadius: '2rem', padding: '4rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📜</div>
            <p style={{ fontSize: '1.25rem', color: 'var(--theme-text-main)', marginBottom: '1.5rem' }}>Your archives are empty...</p>
            <Link href="/compose" className="btn-primary" style={{ display: 'inline-block', padding: '1rem 2rem', background: 'var(--theme-text-royal)', color: 'white', textDecoration: 'none', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
              Start Writing
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}
