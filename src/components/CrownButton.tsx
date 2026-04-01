'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface CrownButtonProps {
  stanzaId: number
  initialCrowned: boolean
  initialCount: number
  poetId?: string
}

export default function CrownButton({
  stanzaId,
  initialCrowned,
  initialCount,
  poetId,
}: CrownButtonProps) {
  const [crowned, setCrowned] = useState(initialCrowned)
  const [count, setCount] = useState(initialCount)

  const toggleCrown = async () => {
    if (!poetId) {
      alert('Dearest reader, you must sign in to bestow crowns!')
      return
    }

    try {
      if (crowned) {
        await supabase
          .from('crowns')
          .delete()
          .eq('stanza_id', stanzaId)
          .eq('poet_id', poetId)
        setCount((c) => c - 1)
      } else {
        await supabase
          .from('crowns')
          .insert({ stanza_id: stanzaId, poet_id: poetId })
        setCount((c) => c + 1)
      }
      setCrowned(!crowned)
    } catch (error) {
      console.error('Crown error:', error)
    }
  }

  return (
    <button
      onClick={toggleCrown}
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
        crowned
          ? 'bg-yellow-100 text-yellow-700 crown-active'
          : 'bg-gray-100 text-gray-500 hover:bg-yellow-50'
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`w-5 h-5 transition-transform duration-300 ${
          crowned ? 'scale-110' : 'scale-100'
        }`}
      >
        <path
          fillRule="evenodd"
          d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
          clipRule="evenodd"
        />
      </svg>
      <span className="font-display text-sm">{count}</span>
    </button>
  )
}