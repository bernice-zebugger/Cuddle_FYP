'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import RichText from '@/components/RichText'
import ImageCropper from '@/components/ImageCropper'

export default function Compose() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [stanzas, setStanzas] = useState([{ content: '' }]) // Changed to object with content
  const [status, setStatus] = useState<'draft' | 'public_draft' | 'published'>('public_draft')
  
  // V2 Additions
  const [genre, setGenre] = useState('Free Verse')
  const [tags, setTags] = useState('')
  
  // Storage states
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [tempImage, setTempImage] = useState<File | null>(null)
  const [cropTarget, setCropTarget] = useState<'cover' | 'banner' | null>(null)
  const [bannerFile, setBannerFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(false)

  const addStanza = () => setStanzas([...stanzas, { content: '' }]) // Changed to add object
  const updateStanzaContent = (index: number, value: string) => { // Renamed and modified
    const newStanzas = [...stanzas]
    newStanzas[index] = { ...newStanzas[index], content: value }
    setStanzas(newStanzas)
  }
  const removeStanza = (index: number) => {
    if (stanzas.length > 1) setStanzas(stanzas.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('You must be signed in!')
      setLoading(false)
      return
    }

      let coverUrl = ''
      if (coverFile) {
        const fileExt = coverFile.name.split('.').pop()
        const p = `${user.id}-cover-${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from('covers').upload(p, coverFile)
        if (uploadError) { alert('Failed uploading cover: ' + uploadError.message); setLoading(false); return; }
        coverUrl = supabase.storage.from('covers').getPublicUrl(p).data.publicUrl
      }

      let bannerUrl = ''
      if (bannerFile) {
        const fileExt = bannerFile.name.split('.').pop()
        const p = `${user.id}-banner-${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage.from('covers').upload(p, bannerFile)
        if (uploadError) { alert('Failed uploading banner: ' + uploadError.message); setLoading(false); return; }
        bannerUrl = supabase.storage.from('covers').getPublicUrl(p).data.publicUrl
      }

      const tagArray = tags.split(',').map(t => t.trim()).filter(t => t !== '')

      const { data, error } = await supabase.from('poems').insert({
        author_id: user.id,
        title,
        genre,
        tags: tagArray,
        status,
        cover_image_url: coverUrl ? coverUrl : null,
        banner_image_url: bannerUrl ? bannerUrl : null
      }).select().single()

    if (error || !data) {
      alert('Failed to create poem: ' + error?.message)
      setLoading(false)
      return
    }

    // 2. Insert Stanzas
    const stanzaInserts = stanzas.filter(s => s.content.trim() !== '').map((stanza, idx) => ({ // Filter and map using stanza.content
      poem_id: data.id,
      author_id: user.id,
      content: stanza.content,
      order_index: idx,
      is_approved: true
    }))

    if (stanzaInserts.length > 0) {
      const { error: stanzaError } = await supabase.from('stanzas').insert(stanzaInserts)
      if (stanzaError) alert('Failed to save stanzas: ' + stanzaError.message)
    }

    router.push(`/poem/${data.id}`)
    setLoading(false)
  }

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', padding: '2rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🪶</div>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.5rem', color: 'var(--theme-bg-contrast)', marginBottom: '0.5rem' }}>
            Compose Your Masterpiece
          </h1>
          <p style={{ color: 'var(--theme-bg-contrast)', opacity: 0.8, fontStyle: 'italic' }}>Shape the imagery, the words, and the cover of your anthology</p>
        </div>

        <div className="dynamic-card animated-drift" style={{ borderRadius: '2rem', padding: '3rem', border: '2px solid rgba(212, 175, 55, 0.3)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Title */}
            <div>
              <label style={{ display: 'block', fontWeight: 600, color: '#800020', marginBottom: '0.5rem', fontSize: '1.25rem', fontFamily: 'Playfair Display, serif' }}>Title of Your Creation</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ode to a Summer's Ball"
                required
                style={{ width: '100%', padding: '1rem', borderRadius: '1rem', border: '2px solid rgba(212, 175, 55, 0.4)', fontSize: '1.5rem', fontFamily: 'Playfair Display, serif', boxSizing: 'border-box' }}
              />
            </div>

            {/* V2 Media and Types */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', background: 'rgba(245, 231, 161, 0.1)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
              
              {/* Dual Image Uploads */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 45%' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: 'var(--theme-text-royal)', marginBottom: '0.5rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif' }}>Volume Cover (Portrait)</label>
                  <div style={{ width: '100%', padding: '1.5rem', background: 'var(--theme-card)', borderRadius: '1rem', border: '2px dashed var(--theme-border)', textAlign: 'center', cursor: 'pointer' }} onClick={() => document.getElementById('coverInput')?.click()}>
                    {coverFile ? (
                      <span style={{ color: 'var(--theme-text-royal)', fontWeight: 600 }}>✓ Locked (Ready to serve)</span>
                    ) : (
                      <span style={{ color: 'var(--theme-text-main)', opacity: 0.6 }}>Click to attach cover front...</span>
                    )}
                    <input id="coverInput" type="file" accept="image/*, image/gif" onChange={(e) => {
                      const f = e.target.files?.[0]; if (f) { setTempImage(f); setCropTarget('cover'); } e.target.value = '';
                    }} style={{ display: 'none' }} />
                  </div>
                </div>
                
                <div style={{ flex: '1 1 45%' }}>
                  <label style={{ display: 'block', fontWeight: 600, color: 'var(--theme-text-royal)', marginBottom: '0.5rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif' }}>Poem Header (Cinematic Banner)</label>
                  <div style={{ width: '100%', padding: '1.5rem', background: 'var(--theme-card)', borderRadius: '1rem', border: '2px dashed var(--theme-border)', textAlign: 'center', cursor: 'pointer' }} onClick={() => document.getElementById('bannerInput')?.click()}>
                    {bannerFile ? (
                      <span style={{ color: 'var(--theme-text-royal)', fontWeight: 600 }}>✓ Locked (Ready to hang)</span>
                    ) : (
                      <span style={{ color: 'var(--theme-text-main)', opacity: 0.6 }}>Click to attach reading banner...</span>
                    )}
                    <input id="bannerInput" type="file" accept="image/*, image/gif" onChange={(e) => {
                      const f = e.target.files?.[0]; if (f) { setTempImage(f); setCropTarget('banner'); } e.target.value = '';
                    }} style={{ display: 'none' }} />
                  </div>
                </div>
              </div>

              {tempImage && (
                <ImageCropper 
                  imageFile={tempImage}
                  aspectRatio={cropTarget === 'banner' ? 800/350 : 2/3}
                  onCrop={(f) => { 
                    if (cropTarget === 'cover') setCoverFile(f); 
                    if (cropTarget === 'banner') setBannerFile(f);
                    setTempImage(null); setCropTarget(null);
                  }}
                  onCancel={() => { setTempImage(null); setCropTarget(null) }}
                />
              )}

              {/* Genre & Tags */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, color: '#800020', marginBottom: '0.5rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif' }}>Genre</label>
                  <select value={genre} onChange={(e) => setGenre(e.target.value)} style={{ width: '100%', padding: '1rem', borderRadius: '1rem', border: '1px solid #d4af37', fontSize: '1rem', background: 'white' }}>
                    <option>Free Verse</option>
                    <option>Sonnet</option>
                    <option>Haiku</option>
                    <option>Limerick</option>
                    <option>Prose</option>
                    <option>Epic</option>
                    <option>Letter</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontWeight: 600, color: '#800020', marginBottom: '0.5rem', fontSize: '1.1rem', fontFamily: 'Playfair Display, serif' }}>Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="angst, heartbreak, ball, enemies to lovers..."
                    style={{ width: '100%', padding: '1rem', borderRadius: '1rem', border: '1px solid #d4af37', fontSize: '1rem', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

            </div>

            {/* Stanzas */}
            <div>
              <label style={{ display: 'block', fontWeight: 600, color: '#800020', marginBottom: '1rem', fontSize: '1.25rem', fontFamily: 'Playfair Display, serif' }}>Your Stanzas</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {stanzas.map((stanza, index) => (
                  <div key={index} style={{ position: 'relative' }}>
                    <RichText
                      value={stanza.content}
                      onChange={(val) => updateStanzaContent(index, val)}
                      placeholder={`Verse ${index + 1}...`}
                    />
                    {stanzas.length > 1 && (
                      <button type="button" onClick={() => removeStanza(index)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(255,255,255,0.9)', padding: '0.5rem', borderRadius: '50%', border: '1px solid #ddd', fontSize: '1rem', cursor: 'pointer', color: '#c00' }}>✕</button>
                    )}
                  </div>
                ))}
              </div>
              
              <button
                type="button"
                onClick={addStanza}
                style={{
                  width: '100%', padding: '1rem', marginTop: '1rem',
                  background: 'rgba(255,255,255,0.5)', border: '2px dashed #d4af37', borderRadius: '1rem',
                  color: '#800020', fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', fontWeight: 600, cursor: 'pointer'
                }}
              >
                ✨ Add Another Stanza ✨
              </button>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eee' }} />

            {/* Publishing Options */}
            <div>
              <label style={{ display: 'block', fontWeight: 600, color: '#800020', marginBottom: '1rem', fontSize: '1.25rem', fontFamily: 'Playfair Display, serif' }}>How shall we present this?</label>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {[
                  { id: 'private_draft', label: 'Private Draft' },
                  { id: 'public_draft', label: 'Publish to archive' },
                  { id: 'published', label: 'Publish Masterpiece' }
                ].map((opts) => (
                  <button
                    key={opts.id}
                    type="button"
                    onClick={() => setStatus(opts.id as any)}
                    className="btn-secondary"
                    style={{
                      flex: '1 1 30%', padding: '1.5rem 1rem', borderRadius: '1rem',
                      background: status === opts.id ? 'var(--theme-text-royal)' : 'transparent',
                      color: status === opts.id ? 'white' : 'var(--theme-text-royal)',
                      border: `2px solid var(--theme-text-royal)`, cursor: 'pointer',
                      fontWeight: 600, fontSize: '1.1rem'
                    }}
                  >
                    {opts.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '1.5rem',
                background: loading ? '#ccc' : 'var(--theme-text-royal)', color: 'white',
                border: 'none', borderRadius: '2rem', fontFamily: 'Playfair Display, serif', fontSize: '1.5rem',
                fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 10px 25px rgba(128, 0, 32, 0.3)'
              }}
            >
              {loading ? 'Committing to ink...' : 'Quill to Paper'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}