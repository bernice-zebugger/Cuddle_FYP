'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function Browse() {
  const [poems, setPoems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPoems()
  }, [])

  const fetchPoems = async () => {
    const { data } = await supabase
      .from('poems')
      .select('*, profiles(username), stanzas(content)')
      .eq('status', 'published') /* Strictly lock to completed masterpieces */
      .order('created_at', { ascending: false })

    if (data) setPoems(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: '#800020', fontFamily: 'Playfair Display, serif' }}>Perusing the treasury...</div>
      </div>
    )
  }

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '3rem 2rem', position: 'relative' }}>
      
      <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(circle at 20% 50%, rgba(255, 192, 203, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(173, 216, 230, 0.15) 0%, transparent 50%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
        
        {/* Navigation */}
        <Link href="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--theme-bg-contrast)', textDecoration: 'none', marginBottom: '2rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
          ← Return to Dashboard
        </Link>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>👑</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 700, color: 'var(--theme-bg-contrast)', marginBottom: '1rem' }}>
            The Poetic Treasury
          </h1>
          <p style={{ color: 'var(--theme-bg-contrast)', opacity: 0.8, fontSize: '1.25rem', fontStyle: 'italic', fontFamily: 'Playfair Display, serif' }}>
            Discover aristocratic literary works from esteemed Society members
          </p>
        </div>

        {/* Poems Grid */}
        {poems.length === 0 ? (
          <div className="dynamic-card animated-drift" style={{ borderRadius: '2rem', padding: '4rem', textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📜</div>
            <p style={{ fontSize: '1.25rem', color: '#666', marginBottom: '1.5rem' }}>The treasury awaits its first verse...</p>
            <Link href="/compose" style={{ display: 'inline-block', padding: '1rem 2rem', background: 'linear-gradient(135deg, #800020 0%, #a00030 100%)', color: 'white', textDecoration: 'none', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
              Be the First to Write
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem' }}>
            {poems.map((poem) => (
              <Link key={poem.id} href={`/poem/${poem.id}`} style={{ textDecoration: 'none' }}>
                <div className="dynamic-card" style={{
                  borderRadius: '1.5rem',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%'
                }}>
                  
                  {/* Cover Image Default Binding */}
                  <div style={{
                    width: '100%',
                    height: '220px',
                    background: poem.cover_image_url ? `url(${poem.cover_image_url}) center/cover` : 'linear-gradient(135deg, #800020, #400010)',
                    position: 'relative'
                  }}>
                    {/* Status Badge */}
                    <div style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', background: poem.status === 'published' ? 'rgba(245, 231, 161, 0.95)' : 'rgba(230, 247, 240, 0.95)', color: poem.status === 'published' ? '#5a4a00' : '#0a4a3a', boxShadow: '0 2px 10px rgba(0,0,0,0.2)' }}>
                      {poem.status === 'published' ? '✓ Complete' : '✎ Draft'}
                    </div>

                    {/* Genre Badge */}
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
                    {/* Tags */}
                    {poem.tags && poem.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        {poem.tags.map((tag: string, idx: number) => (
                          <span key={idx} style={{ background: '#ffeef7', color: '#800020', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontSize: '0.75rem', fontWeight: 600 }}>
                            #{tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid rgba(212, 175, 55, 0.2)' }}>
                      <p style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
                        Unrolled on {new Date(poem.created_at).toLocaleDateString()}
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