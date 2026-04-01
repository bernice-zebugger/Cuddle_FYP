'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import ImageCropper from '@/components/ImageCropper'

export default function UserProfile() {
  const params = useParams()
  const username = decodeURIComponent(params.username as string)
  const router = useRouter()

  const [profile, setProfile] = useState<any>(null)
  const [works, setWorks] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Edit mode state
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')
  const [musicUrl, setMusicUrl] = useState('')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [headerFile, setHeaderFile] = useState<File | null>(null)
  
  const [cropTarget, setCropTarget] = useState<'avatar' | 'header' | null>(null)
  const [tempImage, setTempImage] = useState<File | null>(null)

  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (username) loadData()
  }, [username])

  const loadData = async () => {
    const { data: viewProfile } = await supabase.from('profiles').select('*').eq('username', username).single()
    if (viewProfile) {
      setProfile(viewProfile)
      setBio(viewProfile.bio || '')
      setMusicUrl(viewProfile.music_url || '')

      const { data: poemsData } = await supabase
        .from('poems')
        .select('*, profiles!poems_author_id_fkey(username), stanzas(content)')
        .eq('author_id', viewProfile.id)
        .in('status', ['published', 'public_draft'])
        .order('created_at', { ascending: false })
      
      if (poemsData) setWorks(poemsData)
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: myProfile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setCurrentUser(myProfile)
    }

    setLoading(false)
  }

  const handleUpdate = async () => {
    if (!profile) return
    setSaving(true)
    
    let updatedAvatar = profile.avatar_url
    let updatedHeader = profile.cover_image_url

    if (avatarFile) {
      const ext = avatarFile.name.split('.').pop()
      const p = `${currentUser.id}-${Date.now()}-avatar.${ext}`
      const { error } = await supabase.storage.from('avatars').upload(p, avatarFile)
      if (error) { alert('Failed uploading avatar: ' + error.message); setSaving(false); return; }
      updatedAvatar = supabase.storage.from('avatars').getPublicUrl(p).data.publicUrl
    }

    if (headerFile) {
      const ext = headerFile.name.split('.').pop()
      const p = `${currentUser.id}-${Date.now()}-cover.${ext}`
      const { error } = await supabase.storage.from('covers').upload(p, headerFile)
      if (error) { alert('Failed uploading banner: ' + error.message); setSaving(false); return; }
      updatedHeader = supabase.storage.from('covers').getPublicUrl(p).data.publicUrl
    }

    const { error } = await supabase.from('profiles').update({ 
      bio, 
      music_url: musicUrl,
      avatar_url: updatedAvatar,
      cover_image_url: updatedHeader
    }).eq('id', profile.id)

    if (!error) {
      setProfile({ ...profile, bio, music_url: musicUrl, avatar_url: updatedAvatar, cover_image_url: updatedHeader })
      setEditing(false)
    } else {
      alert('Failed to update: ' + error.message)
    }
    setSaving(false)
  }

  const getEmbedUrl = (url: string) => {
    if (!url) return ''
    if (url.includes('spotify.com') && !url.includes('embed')) {
      return url.replace('spotify.com/', 'spotify.com/embed/')
    }
    return url
  }

  if (loading) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: 'var(--theme-bg-contrast)', fontFamily: 'Playfair Display, serif' }}>Fetching the Society records...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="dynamic-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="dynamic-card animated-drift" style={{ padding: '3rem', borderRadius: '2rem', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--theme-text-royal)', marginBottom: '1rem' }}>Poet Not Found</h2>
          <Link href="/dashboard" className="btn-primary" style={{ padding: '1rem 2rem', background: 'var(--theme-text-royal)', color: 'white', borderRadius: '9999px', textDecoration: 'none', fontWeight: 'bold', display: 'inline-block' }}>Return to Dashboard</Link>
        </div>
      </div>
    )
  }

  const isOwner = currentUser?.id === profile.id

  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%' }}>
      
      {/* Cinematic Banner */}
      <div style={{ width: '100%', height: '350px', background: profile.cover_image_url ? `url(${profile.cover_image_url}) center/cover` : 'var(--theme-bg)', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")', opacity: 0.5, pointerEvents: 'none' }} />
        
        {editing && (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: 'rgba(255,255,255,0.9)', padding: '1rem', borderRadius: '1rem', cursor: 'pointer', zIndex: 10 }} onClick={() => document.getElementById('headerInp')?.click()}>
            <b>Change Cover Image 📷</b>
            <input id="headerInp" type="file" accept="image/*, image/gif" onChange={e => {
              const f = e.target.files?.[0]
              if (f) { setTempImage(f); setCropTarget('header'); }
              e.target.value = ''
            }} style={{ display: 'none' }} />
          </div>
        )}

        <Link href="/dashboard" style={{ position: 'absolute', top: '2rem', left: '2rem', color: 'var(--theme-text-royal)', textDecoration: 'none', background: 'rgba(255,255,255,0.8)', padding: '0.5rem 1rem', borderRadius: '9999px', fontFamily: 'Playfair Display, serif', fontWeight: 600 }}>
          ← Back
        </Link>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem', position: 'relative' }}>
        
        {/* Avatar */}
        <div style={{ marginTop: '-75px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
          <div 
            style={{ width: '150px', height: '150px', borderRadius: '50%', background: profile.avatar_url ? `url(${profile.avatar_url}) center/cover` : 'linear-gradient(135deg, var(--theme-text-royal), #d4af37)', border: '6px solid #fdfcfd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', cursor: editing ? 'pointer' : 'default', position: 'relative' }}
            onClick={() => editing && document.getElementById('avatarInp')?.click()}
          >
            {!profile.avatar_url && '👑'}
            {editing && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1rem', fontWeight: 'bold' }}>
                Edit Avatar
                <input id="avatarInp" type="file" accept="image/*, image/gif" onChange={e => {
                  const f = e.target.files?.[0]
                  if (f) { setTempImage(f); setCropTarget('avatar'); }
                  e.target.value = ''
                }} style={{ display: 'none' }} />
              </div>
            )}
          </div>
          
          {isOwner && !editing && (
            <button onClick={() => setEditing(true)} style={{ padding: '0.75rem 1.5rem', background: 'white', border: '2px solid #d4af37', borderRadius: '9999px', color: 'var(--theme-text-royal)', fontFamily: 'Playfair Display, serif', fontWeight: 600, cursor: 'pointer', marginBottom: '1rem' }}>
              Edit Profile
            </button>
          )}
        </div>

        {/* Profile Info */}
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '3rem', fontWeight: 700, color: '#1a1a2e', marginBottom: '0.5rem' }}>
            {profile.username}
          </h1>
          
          {editing ? (
            <div style={{ background: 'rgba(255, 238, 247, 0.5)', padding: '2rem', borderRadius: '1rem', border: '1px solid #ffeef7' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--theme-text-royal)' }}>Your Bio</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                style={{ width: '100%', minHeight: '100px', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #d4af37', fontSize: '1rem', marginBottom: '1rem', resize: 'vertical' }}
              />

              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--theme-text-royal)' }}>Spotify Track/Playlist URL (Moodboard)</label>
              <input
                type="text"
                value={musicUrl}
                onChange={e => setMusicUrl(e.target.value)}
                placeholder="https://open.spotify.com/track/..."
                style={{ width: '100%', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #d4af37', fontSize: '1rem', marginBottom: '1.5rem' }}
              />

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button disabled={saving} onClick={handleUpdate} style={{ padding: '0.5rem 1.5rem', background: 'var(--theme-text-royal)', color: 'white', border: 'none', borderRadius: '9999px', cursor: 'pointer', fontFamily: 'Playfair Display, serif' }}>{saving ? 'Saving...' : 'Save'}</button>
                <button disabled={saving} onClick={() => setEditing(false)} style={{ padding: '0.5rem 1.5rem', background: 'transparent', color: 'var(--theme-text-royal)', border: '1px solid var(--theme-text-royal)', borderRadius: '9999px', cursor: 'pointer', fontFamily: 'Playfair Display, serif' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
                {profile.bio ? (
                  <p style={{ fontSize: '1.1rem', color: '#444', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{profile.bio}</p>
                ) : (
                  <p style={{ fontSize: '1.1rem', color: '#888', fontStyle: 'italic' }}>A poet of mystery, leaving no trace but their words...</p>
                )}
              </div>
              
              {/* Spotify Embed */}
              {profile.music_url && (
                <div style={{ width: '300px' }}>
                  <h3 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Mood</h3>
                  <iframe 
                    style={{ borderRadius: '12px' }} 
                    src={getEmbedUrl(profile.music_url)} 
                    width="100%" 
                    height="152" 
                    frameBorder="0" 
                    allowFullScreen={false} 
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                    loading="lazy">
                  </iframe>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Poetry Feed */}
        <div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--theme-text-royal)', marginBottom: '1.5rem', borderBottom: '2px solid #ffeef7', paddingBottom: '0.5rem' }}>
            Manuscripts ({works.length})
          </h2>

          {works.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.5)', borderRadius: '1rem', border: '1px dashed #d4af37' }}>
              <p style={{ color: '#666', fontSize: '1.1rem', fontStyle: 'italic' }}>No public compositions have been unrolled yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {works.map(poem => (
                <Link key={poem.id} href={`/poem/${poem.id}`} style={{ textDecoration: 'none' }}>
                  <div className="dynamic-card" style={{ borderRadius: '1.5rem', padding: '2rem', transition: 'transform 0.2s ease', cursor: 'pointer', display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    
                    {poem.cover_image_url && (
                      <div style={{ width: '100px', height: '100px', borderRadius: '0.75rem', background: `url(${poem.cover_image_url}) center/cover` }} />
                    )}
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', color: '#1a1a2e', marginBottom: '0.5rem' }}>
                          {poem.title}
                        </h3>
                        <span style={{ background: poem.status === 'published' ? '#f5e7a1' : '#e6f7f0', color: poem.status === 'published' ? '#5a4a00' : '#0a4a3a', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 }}>
                          {poem.status === 'published' ? 'Published' : 'Open Draft'}
                        </span>
                      </div>
                      <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        {poem.genre && <span style={{ marginRight: '1rem', color: 'var(--theme-text-royal)', fontWeight: 600 }}>{poem.genre}</span>}
                        {new Date(poem.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        
        <div style={{ paddingBottom: '4rem' }} />
      </div>

      {tempImage && (
        <ImageCropper 
          imageFile={tempImage}
          aspectRatio={cropTarget === 'header' ? 800/350 : 1}
          onCrop={(f) => {
            if (cropTarget === 'header') setHeaderFile(f)
            else if (cropTarget === 'avatar') setAvatarFile(f)
            setTempImage(null)
            setCropTarget(null)
          }}
          onCancel={() => { setTempImage(null); setCropTarget(null) }}
        />
      )}
    </div>
  )
}
