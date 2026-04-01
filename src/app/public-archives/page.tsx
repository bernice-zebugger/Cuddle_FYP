'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function PublicArchives() {
  const [poems, setPoems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPoems()
  }, [])

  const fetchPoems = async () => {
    const { data } = await supabase
      .from('poems')
      .select('*, profiles(username), stanzas(content)')
      .eq('status', 'public_draft')
      .order('created_at', { ascending: false })

    if (data) setPoems(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: 'var(--theme-bg-contrast)', fontFamily: 'Playfair Display, serif' }}>Sorting through the public salons...</div>
      </div>
    )
  }

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '3rem 2rem', position: 'relative' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
        
        {/* Navigation */}
        <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--theme-bg-contrast)', textDecoration: 'none', marginBottom: '2rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
          ← Return to Chambers
        </Link>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🏛️</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 700, color: 'var(--theme-bg-contrast)', marginBottom: '1rem' }}>
            The Public Archives
          </h1>
          <p style={{ color: 'var(--theme-bg-contrast)', opacity: 0.8, fontSize: '1.25rem', fontStyle: 'italic', fontFamily: 'Playfair Display, serif' }}>
            Step into the collaborative circles of the Society and join incomplete works.
          </p>
        </div>

        {/* Poems Grid */}
        {poems.length === 0 ? (
          <div className="dynamic-card animated-drift" style={{ borderRadius: '2rem', padding: '4rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📜</div>
            <p style={{ fontSize: '1.25rem', color: 'var(--theme-text-main)', marginBottom: '1.5rem' }}>No open collaborations at this time...</p>
            <Link href="/compose" className="btn-primary" style={{ display: 'inline-block', padding: '1rem 2rem', background: 'var(--theme-text-royal)', color: 'white', textDecoration: 'none', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
              Start a Collaboration
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem' }}>
            {poems.map((poem) => (
              <Link key={poem.id} href={`/poem/${poem.id}`} style={{ textDecoration: 'none' }}>
                <div className="dynamic-card" style={{ borderRadius: '1.5rem', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%' }}>
                  
                  {/* Cover Image */}
                  <div style={{ width: '100%', height: '220px', background: poem.cover_image_url ? `url(${poem.cover_image_url}) center/cover` : 'var(--theme-border)', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', background: 'rgba(245, 231, 161, 0.95)', color: '#5a4a00', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
                      Open Collaboration
                    </div>
                    {poem.genre && (
                      <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', padding: '0.4rem 1rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: 600, background: 'rgba(0,0,0,0.6)', color: 'white', backdropFilter: 'blur(4px)' }}>
                        {poem.genre.toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--theme-text-royal)', marginBottom: '0.5rem', lineHeight: 1.2 }}>
                      {poem.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '1rem' }}>✍️</span>
                      <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', fontWeight: 600, color: 'var(--theme-text-main)' }}>
                        {poem.profiles?.username || 'Unknown'}
                      </p>
                    </div>
                    {poem.stanzas && poem.stanzas.length > 0 && (
                      <p style={{ color: 'var(--theme-text-main)', opacity: 0.8, fontSize: '1rem', fontStyle: 'italic', marginBottom: '1rem', flex: 1 }}>
                        "{poem.stanzas[0].content.replace(/<[^>]+>/g, '').substring(0, 80)}..."
                      </p>
                    )}
                    <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--theme-border)' }}>
                      <p style={{ fontSize: '0.85rem', color: 'var(--theme-text-main)', opacity: 0.8, fontStyle: 'italic' }}>
                        Opened on {new Date(poem.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
