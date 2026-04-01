'use client'

import { useEffect, useState } from 'react'

interface Sparkle {
  id: number
  top: string
  left: string
  delay: string
  duration: string
  scale: number
  tx1: string
  ty1: string
  tx2: string
  ty2: string
}

export default function Sparkles() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  useEffect(() => {
    // Generate organic chaotic fireflies
    const generated: Sparkle[] = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 10}s`,
      duration: `${25 + Math.random() * 25}s`,
      scale: 0.8 + Math.random() * 1.5,
      tx1: `${(Math.random() - 0.5) * 150}px`,
      ty1: `${(Math.random() - 0.5) * 150}px`,
      tx2: `${(Math.random() - 0.5) * 150}px`,
      ty2: `${(Math.random() - 0.5) * 150}px`,
    }))
    setSparkles(generated)
  }, [])

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: -2 }}>
      
      {/* GLOWING FIREFLY DUST */}
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className="sparkle"
          style={{
            top: sparkle.top,
            left: sparkle.left,
            animationDelay: sparkle.delay,
            animationDuration: sparkle.duration,
            transform: `scale(${sparkle.scale})`,
            '--tx1': sparkle.tx1,
            '--ty1': sparkle.ty1,
            '--tx2': sparkle.tx2,
            '--ty2': sparkle.ty2,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}