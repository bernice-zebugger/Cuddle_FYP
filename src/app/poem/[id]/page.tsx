'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import RichText from '@/components/RichText'

export default function PoemDetail() {
  const params = useParams()
  const poemId = params.id as string
  const router = useRouter()

  const [poem, setPoem] = useState<any>(null)
  const [stanzas, setStanzas] = useState<any[]>([])
  const [pendingStanzas, setPendingStanzas] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [newStanza, setNewStanza] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [activeStanzaId, setActiveStanzaId] = useState<string | null>(null)
  const [comments, setComments] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)

  useEffect(() => {
    if (poemId) loadData()
  }, [poemId])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setCurrentUser(profile)
    }

    const { data: poemData } = await supabase.from('poems').select('*, profiles(username)').eq('id', poemId).single()

    if (poemData) {
      setPoem(poemData)
      const { data: stanzaData } = await supabase.from('stanzas').select('*, profiles(username)').eq('poem_id', poemId).order('order_index')
      if (stanzaData) {
        setStanzas(stanzaData.filter((s: any) => s.is_approved))
        setPendingStanzas(stanzaData.filter((s: any) => !s.is_approved))
      }
    }
    setLoading(false)
  }

  const toggleComments = async (stanzaId: string) => {
    if (activeStanzaId === stanzaId) {
      setActiveStanzaId(null)
      return
    }
    setActiveStanzaId(stanzaId)
    setLoadingComments(true)
    const { data } = await supabase.from('comments').select('*, profiles(username)').eq('stanza_id', stanzaId).order('created_at', { ascending: true })
    if (data) setComments(data)
    setLoadingComments(false)
  }

  const handleAddComment = async (stanzaId: string) => {
    if (!currentUser) return alert('You must be signed in to comment.')
    if (!newComment.trim()) return
    const { error } = await supabase.from('comments').insert({ stanza_id: stanzaId, user_id: currentUser.id, content: newComment })
    if (!error) { setNewComment(''); toggleComments(stanzaId); }
  }

  const handleAddStanza = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser) return alert('You must be signed in to contribute.')
    setSubmitting(true)
    const isOwner = currentUser.id === poem.author_id
    const { error } = await supabase.from('stanzas').insert({ poem_id: poem.id, author_id: currentUser.id, content: newStanza, order_index: stanzas.length + (isOwner ? 0 : pendingStanzas.length), is_approved: isOwner })
    if (!error) { setNewStanza(''); loadData(); }
    setSubmitting(false)
  }

  const handleApprove = async (stanzaId: string) => {
    const { error } = await supabase.from('stanzas').update({ is_approved: true }).eq('id', stanzaId)
    if (!error) loadData()
  }

  const handleReject = async (stanzaId: string) => {
    const { error } = await supabase.from('stanzas').delete().eq('id', stanzaId)
    if (!error) loadData()
  }

  const changeStatus = async (newStatus: string) => {
    const { error } = await supabase.from('poems').update({ status: newStatus }).eq('id', poem.id)
    if (!error) loadData()
  }

  if (loading || !poem) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="dynamic-text-royal" style={{ fontSize: '1.5rem', fontFamily: 'Playfair Display, serif' }}>{loading ? 'Unrolling the manuscript...' : 'Manuscript Not Found'}</div>
      </div>
    )
  }

  const isOwner = Boolean(currentUser?.id && poem?.author_id && String(currentUser.id) === String(poem.author_id))
  const isPublicDraft = poem.status === 'public_draft'
  const canAddStanza = Boolean(currentUser && (isPublicDraft || isOwner))

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '3rem 2rem' }}>
      
      {/* Cinematic Banner */}
      {poem.banner_image_url && (
        <div className="dynamic-card animated-drift" style={{ width: '100%', height: '350px', maxWidth: '1200px', margin: '0 auto 3rem auto', borderRadius: '2.5rem', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', background: `url(${poem.banner_image_url}) center/cover` }} />
      )}

      {/* Return to browse */}
      <div style={{ maxWidth: '800px', margin: '0 auto', marginBottom: '2rem' }}>
        <Link href="/dashboard" style={{ color: 'var(--theme-text-royal)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
          ← Back to Dashboard
        </Link>
      </div>
      
      {/* V2 AESTHETIC HEADER */}
      <div style={{ 
        width: '100%', 
        height: '400px', 
        background: poem.cover_image_url ? `url(${poem.cover_image_url}) center/cover` : 'var(--theme-bg)',
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        borderBottom: '2px solid var(--theme-border)'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
        
        <div style={{ maxWidth: '900px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 10, padding: '2rem' }}>
          <Link href="/dashboard" style={{ position: 'absolute', top: '-180px', left: '2rem', color: 'white', textDecoration: 'none', background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', padding: '0.5rem 1rem', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
            ← Back
          </Link>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span style={{ background: poem.status === 'published' ? 'var(--theme-accent)' : 'rgba(255,255,255,0.8)', color: 'black', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600 }}>
              {poem.status === 'published' ? '✓ Masterpiece' : '🤝 Open Draft'}
            </span>
            {poem.genre && (
              <span style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600, backdropFilter: 'blur(4px)' }}>
                {poem.genre}
              </span>
            )}
            {poem.tags?.map((tag: string, idx: number) => (
              <span key={idx} style={{ background: 'var(--theme-text-royal)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600 }}>
                #{tag.trim()}
              </span>
            ))}
          </div>

          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 700, color: 'white', marginBottom: '0.5rem', lineHeight: 1.1 }}>
            {poem.title}
          </h1>

          <Link href={`/profile/${poem.profiles?.username}`} style={{ textDecoration: 'none', display: 'inline-block' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--theme-accent)', cursor: 'pointer' }}>
              <span style={{ fontSize: '1.25rem' }}>✍️</span>
              <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', fontWeight: 600 }}>
                {poem.profiles?.username}
              </span>
            </div>
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', marginBottom: '4rem' }}>
          {stanzas.map((stanza, index) => (
            <div key={stanza.id} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div className="dynamic-card" style={{ flex: 1, borderRadius: '1.5rem', padding: '2.5rem', position: 'relative', boxShadow: '0 4px 15px -5px rgba(0,0,0,0.05)' }}>
                <div style={{ position: 'absolute', top: '-12px', left: '2rem', padding: '0.25rem 1rem', background: 'var(--theme-accent)', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: 700, color: '#111', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  Stanza {index + 1}
                </div>
                
                <button onClick={() => toggleComments(stanza.id)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: activeStanzaId === stanza.id ? 'var(--theme-text-royal)' : 'transparent', color: activeStanzaId === stanza.id ? 'white' : 'var(--theme-text-royal)', border: '1px solid var(--theme-border)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                  <span style={{ fontSize: '1.25rem' }}>💬</span>
                </button>

                <div
                  className="rich-text-content"
                  style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', lineHeight: 1.8, whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}
                  dangerouslySetInnerHTML={{ __html: stanza.content }}
                />

                {stanza.author_id !== poem.author_id && (
                  <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--theme-border)', fontSize: '0.9rem', opacity: 0.7, fontStyle: 'italic' }}>
                    Penned by {stanza.profiles?.username}
                  </div>
                )}
                
                {isOwner && index > 0 && (
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'flex-end', borderTop: '1px solid var(--theme-border)', paddingTop: '1rem' }}>
                    <button onClick={() => handleReject(stanza.id)} style={{ background: 'transparent', color: 'red', opacity: 0.6, border: 'none', cursor: 'pointer', fontSize: '0.85rem', textDecoration: 'underline' }}>Remove Verse</button>
                  </div>
                )}
              </div>

              {activeStanzaId === stanza.id && (
                <div className="dynamic-card" style={{ width: '350px', borderRadius: '1.5rem', padding: '1.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', maxHeight: '400px' }}>
                  <h4 className="dynamic-text-royal" style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid var(--theme-border)', paddingBottom: '0.5rem' }}>Society Whispers</h4>
                  <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
                    {loadingComments ? <p>Gathering whispers...</p> : comments.length === 0 ? <p>No tattles yet.</p> : comments.map(c => (
                        <div key={c.id} style={{ background: 'var(--theme-bg)', padding: '1rem', borderRadius: '1rem' }}>
                          <p className="dynamic-text-royal" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.25rem' }}>{c.profiles?.username}</p>
                          <p style={{ fontSize: '0.95rem' }}>{c.content}</p>
                        </div>
                      ))}
                  </div>
                  {currentUser && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input className="dynamic-input" type="text" value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddComment(stanza.id)} placeholder="Leave a whisper..." style={{ flex: 1, padding: '0.75rem', borderRadius: '9999px' }} />
                      <button onClick={() => handleAddComment(stanza.id)} style={{ padding: '0.75rem', background: 'var(--theme-text-royal)', color: 'white', border: 'none', borderRadius: '50%', cursor: 'pointer' }}>➤</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* OWNER STATUS CONTROLS */}
        {isOwner && (
          <div className="dynamic-card" style={{ marginTop: '3rem', textAlign: 'center', padding: '2rem', borderRadius: '1rem', border: '1px dashed var(--theme-text-royal)' }}>
            <h3 className="dynamic-text-royal" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Manage Masterpiece Status</h3>
            <p style={{ marginBottom: '1.5rem', fontSize: '1rem', opacity: 0.8 }}>Set your poem's visibility. You can unpublish it back to a draft at any time to halt additions.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button disabled={poem.status === 'draft'} onClick={() => changeStatus('draft')} style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', border: '2px solid var(--theme-border)', cursor: 'pointer', background: poem.status === 'draft' ? 'var(--theme-text-royal)' : 'transparent', color: poem.status === 'draft' ? 'white' : 'inherit', fontWeight: 600 }}>🔒 Private Draft</button>
              <button disabled={poem.status === 'public_draft'} onClick={() => changeStatus('public_draft')} style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', border: '2px solid var(--theme-border)', cursor: 'pointer', background: poem.status === 'public_draft' ? 'var(--theme-text-royal)' : 'transparent', color: poem.status === 'public_draft' ? 'white' : 'inherit', fontWeight: 600 }}>🤝 Public Collaboration</button>
              <button disabled={poem.status === 'published'} onClick={() => changeStatus('published')} style={{ padding: '0.75rem 1.5rem', borderRadius: '9999px', border: '2px solid var(--theme-border)', cursor: 'pointer', background: poem.status === 'published' ? 'var(--theme-text-royal)' : 'transparent', color: poem.status === 'published' ? 'white' : 'inherit', fontWeight: 600 }}>📖 Published (Locked)</button>
            </div>
          </div>
        )}

        {/* OWNER CONTROLS: Pending Stanzas */}
        {isOwner && pendingStanzas.length > 0 && (
          <div className="dynamic-card" style={{ marginTop: '3rem', borderRadius: '2rem', padding: '2.5rem', border: '2px solid var(--theme-border)' }}>
            <h3 className="dynamic-text-royal" style={{ fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center' }}>Pending Additions ({pendingStanzas.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingStanzas?.map((stanza: any) => (
                <div key={stanza.id} className="dynamic-bg" style={{ padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--theme-border)' }}>
                  <div className="rich-text-content" style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', marginBottom: '1rem', whiteSpace: 'pre-wrap' }} dangerouslySetInnerHTML={{ __html: stanza.content }} />
                  <p style={{ fontSize: '0.9rem', opacity: 0.7, marginBottom: '1rem', fontStyle: 'italic' }}>Submitted by {stanza.profiles?.username}</p>
                    {/* Author Controls */}
                    {isOwner && (
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button onClick={() => handleApprove(stanza.id)} className="btn-primary" style={{ background: 'var(--theme-text-royal)', color: 'white', padding: '0.5rem 1.5rem', borderRadius: '2rem', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Accept Verse</button>
                        <button onClick={() => handleReject(stanza.id)} style={{ background: 'transparent', color: 'var(--theme-text-royal)', padding: '0.5rem 1.5rem', borderRadius: '2rem', border: '2px solid var(--theme-text-royal)', cursor: 'pointer', fontWeight: 600 }}>Reject Verse</button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COLLABORATOR FORM */}
        {canAddStanza && (
          <div className="dynamic-card" style={{ marginTop: '3rem', borderRadius: '2rem', padding: '2.5rem', textAlign: 'center', border: '2px dashed var(--theme-text-royal)' }}>
            <h3 className="dynamic-text-royal" style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Contribute to the Tale</h3>
            <form onSubmit={handleAddStanza}>
              <RichText value={newStanza} onChange={setNewStanza} placeholder="Pen your words gracefully..." />
              <div style={{ marginTop: '1rem' }}>
                <button disabled={submitting} type="submit" style={{ padding: '1rem 2rem', background: 'var(--theme-text-royal)', color: 'white', border: 'none', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', cursor: submitting ? 'not-allowed' : 'pointer' }}>Offer Verse</button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  )
}
