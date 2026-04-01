'use client'

import { useState, useEffect } from 'react'
import { supabase, type Tattler, type Poet } from '@/lib/supabase'

interface TattlersProps {
  stanzaId: number
  currentPoetId?: string
  currentNomDePlume?: string
}

export default function Tattlers({
  stanzaId,
  currentPoetId,
  currentNomDePlume,
}: TattlersProps) {
  const [tattlers, setTattlers] = useState<(Tattler & { poets: Poet })[]>([])
  const [newTattle, setNewTattle] = useState('')

  useEffect(() => {
    fetchTattlers()

    const channel = supabase
      .channel(`tattlers:${stanzaId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tattlers',
          filter: `stanza_id=eq.${stanzaId}`,
        },
        (payload) => {
          const newTattler = payload.new as Tattler & { poets: Poet }
          setTattlers((prev) => [...prev, newTattler])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [stanzaId])

  const fetchTattlers = async () => {
    const { data } = await supabase
      .from('tattlers')
      .select('*, poets(nom_de_plume)')
      .eq('stanza_id', stanzaId)
      .order('inserted_at', { ascending: true })

    if (data) setTattlers(data as (Tattler & { poets: Poet })[])
  }

  const submitTattle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentPoetId || !newTattle.trim()) return

    await supabase.from('tattlers').insert({
      stanza_id: stanzaId,
      poet_id: currentPoetId,
      line: newTattle.trim(),
    })

    setNewTattle('')
  }

  return (
    <div className="mt-4 p-4 bg-purple-50/50 rounded-xl border border-white/50">
      <h4 className="whistledown-script text-lg mb-3 flex items-center gap-2">
        <span>🪶</span>
        The Tattlers
      </h4>

      <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
        {tattlers.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            No whispers yet... Be the first to tattle!
          </p>
        ) : (
          tattlers.map((t) => (
            <div key={t.id} className="text-sm p-2 bg-white/50 rounded-lg">
              <span className="font-display font-semibold text-regency-burgundy">
                {t.poets?.nom_de_plume || 'Anonymous'}
              </span>
              <span className="text-gray-600">: {t.line}</span>
            </div>
          ))
        )}
      </div>

      {currentPoetId ? (
        <form onSubmit={submitTattle} className="flex gap-2">
          <input
            type="text"
            value={newTattle}
            onChange={(e) => setNewTattle(e.target.value)}
            placeholder="Whisper your thoughts, dear reader..."
            className="flex-1 px-3 py-2 rounded-lg border border-gray-200 bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-200"
            maxLength={200}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-regency-burgundy text-white rounded-lg text-sm font-display hover:bg-opacity-90 transition-colors"
          >
            Tattle
          </button>
        </form>
      ) : (
        <p className="text-xs text-gray-500 italic">
          Sign in to join the gossip...
        </p>
      )}
    </div>
  )
}