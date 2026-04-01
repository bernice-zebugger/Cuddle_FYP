'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function ProfileRedirect() {
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('profiles').select('username').eq('id', user.id).single()
        if (data && data.username) {
          router.push(`/profile/${encodeURIComponent(data.username)}`)
        } else {
          router.push('/dashboard')
        }
      } else {
        router.push('/auth/signin')
      }
    }
    checkUser()
  }, [router])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #ffeef7, #fdfcfd, #d8e8ff)' }}>
      <div style={{ fontSize: '1.5rem', fontFamily: 'Playfair Display, serif', color: '#800020' }}>Seeking profile...</div>
    </div>
  )
}