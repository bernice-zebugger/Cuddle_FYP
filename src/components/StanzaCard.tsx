'use client'

import { useState, useEffect } from 'react'
import { supabase, type Stanza } from '@/lib/supabase'
import CrownButton from './CrownButton'
import AIBadge from './AIBadge'
import Tattlers from './Tattlers'

interface StanzaCardProps {
  stanza: Stanza
  currentPoetId?: string
  currentNomDePlume?: string
  isOwner: boolean
  poemFinished: boolean
  onContinue?: (stanzaId: number, body: string) => void
}

export default function StanzaCard({
  stanza,
  currentPoetId,
  currentNomDePlume,
  isOwner,
  poemFinished,
  onContinue,
}: StanzaCardProps) {
  const [crownCount, setCrownCount] = useState(0)
  const [userCrowned, setUserCrowned] = useState(false)
  const [continueText, setContinueText] = useState('')
  const [showContinue, setShowContinue] = useState(false)

  useEffect(() => {
    fetchCrownData()
  }, [stanza.id, currentPoetId])

  const fetchCrownData = async () => {
    const { count } = await supabase
      .from('crowns')
      .select('*', { count: 'exact', head: true })
      .eq('stanza_id', stanza.id)

    setCrownCount(count || 0)

    if (currentPoetId) {
      const { data } = await supabase
        .from('crowns')
        .select('*')
        .eq('stanza_id', stanza.id)
        .eq('poet_id', currentPoetId)
        .single()

      setUserCrowned(!!data)
    }
  }

  const handleContinue = () => {
    if (onContinue && continueText.trim()) {
      onContinue(stanza.id, continueText)
      setContinueText('')
      setShowContinue(false)
    }
  }

  return (
    <div className="regency-card mb-6">
      <div className="flex justify-between items-start mb-4">
        <span className="text-sm text-gray-500 font-display">
          Stanza {stanza.idx + 1}
        </span>
        <AIBadge
          aiGenerated={stanza.ai_generated || false}
          confidence={stanza.ai_confidence}
        />
      </div>

      <div className="font-body text-lg leading-relaxed text-gray-800 mb-4 whitespace-pre-wrap">
        {stanza.body}
      </div>

      <div className="flex justify-between items-center border-t border-gray-100 pt-4">
        <CrownButton
          stanzaId={stanza.id}
          initialCrowned={userCrowned}
          initialCount={crownCount}
          poetId={currentPoetId}
        />

        {!poemFinished && !isOwner && currentPoetId && (
          <button
            onClick={() => setShowContinue(!showContinue)}
            className="text-sm text-regency-burgundy hover:underline"
          >
            {showContinue ? 'Hide quill' : 'Continue this tale...'}
          </button>
        )}
      </div>

      {showContinue && !poemFinished && (
        <div className="mt-4 p-4 bg-green-50/30 rounded-lg">
          <textarea
            value={continueText}
            onChange={(e) => setContinueText(e.target.value)}
            placeholder="Add your verses to this tale..."
            className="w-full p-3 rounded-lg border border-gray-200 bg-white/80 resize-none focus:outline-none focus:ring-2 focus:ring-yellow-200"
            rows={3}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={() => setShowContinue(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleContinue}
              className="px-4 py-2 bg-regency-burgundy text-white rounded-lg text-sm font-display hover:bg-opacity-90"
            >
              Add Verse
            </button>
          </div>
        </div>
      )}

      <Tattlers
        stanzaId={stanza.id}
        currentPoetId={currentPoetId}
        currentNomDePlume={currentNomDePlume}
      />
    </div>
  )
}