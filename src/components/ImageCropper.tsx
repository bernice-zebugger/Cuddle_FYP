'use client'

import { useState, useRef, useEffect } from 'react'

interface CropperProps {
  imageFile: File
  aspectRatio?: number
  onCrop: (file: File) => void
  onCancel: () => void
}

export default function ImageCropper({ imageFile, aspectRatio = 1, onCrop, onCancel }: CropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  const cWidth = 350
  const cHeight = 350 / aspectRatio
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStart = useRef({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      draw()
    }
    img.src = URL.createObjectURL(imageFile)
  }, [imageFile])

  useEffect(() => {
    draw()
  }, [scale, position])

  const draw = () => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Calculate aspect ratio cover
    const scaleToFit = Math.max(canvas.width / img.width, canvas.height / img.height)
    const finalScale = scaleToFit * scale

    const scaledWidth = img.width * finalScale
    const scaledHeight = img.height * finalScale

    const centerX = canvas.width / 2
    const centerY = canvas.height / 2

    const drawX = centerX - scaledWidth / 2 + position.x
    const drawY = centerY - scaledHeight / 2 + position.y

    ctx.drawImage(img, drawX, drawY, scaledWidth, scaledHeight)
    
    // Draw Grid Overlay
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(canvas.width/3, 0); ctx.lineTo(canvas.width/3, canvas.height)
    ctx.moveTo(canvas.width*2/3, 0); ctx.lineTo(canvas.width*2/3, canvas.height)
    ctx.moveTo(0, canvas.height/3); ctx.lineTo(canvas.width, canvas.height/3)
    ctx.moveTo(0, canvas.height*2/3); ctx.lineTo(canvas.width, canvas.height*2/3)
    ctx.stroke()
    ctx.setLineDash([])
  }

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true)
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY
    dragStart.current = { x: clientX - position.x, y: clientY - position.y }
  }

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY
    setPosition({ x: clientX - dragStart.current.x, y: clientY - dragStart.current.y })
  }

  const handleMouseUp = () => setIsDragging(false)

  const handleSave = () => {
    if (!canvasRef.current || !imgRef.current) return
    
    // Redraw without grid to avoid painting guidelines onto the result!
    const ctx = canvasRef.current.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
      const scaleToFit = Math.max(canvasRef.current.width / imgRef.current.width, canvasRef.current.height / imgRef.current.height)
      const finalScale = scaleToFit * scale
      const drawX = (canvasRef.current.width / 2) - ((imgRef.current.width * finalScale) / 2) + position.x
      const drawY = (canvasRef.current.height / 2) - ((imgRef.current.height * finalScale) / 2) + position.y
      ctx.drawImage(imgRef.current, drawX, drawY, imgRef.current.width * finalScale, imgRef.current.height * finalScale)
    }

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `cropped-${Date.now()}.jpg`, { type: 'image/jpeg' })
        onCrop(file)
      }
    }, 'image/jpeg', 0.95)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div 
        style={{ background: 'var(--theme-card)', padding: '2rem', borderRadius: '1.5rem', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}
        onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
        onTouchMove={handleMouseMove} onTouchEnd={handleMouseUp}
      >
        <h3 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--theme-text-royal)', fontSize: '1.5rem', textAlign: 'center' }}>Adjust Grid & Crop</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--theme-text-main)', textAlign: 'center', marginBottom: '0.5rem' }}>Drag to perfectly center your aesthetic</p>
        
        <div style={{ borderRadius: '1rem', overflow: 'hidden', border: '2px solid var(--theme-border)', background: '#000', display: 'flex', justifyContent: 'center' }}>
          <canvas
            ref={canvasRef}
            width={cWidth}
            height={cHeight}
            style={{ width: '100%', maxWidth: `${cWidth}px`, height: 'auto', display: 'block', cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleMouseDown}
          />
        </div>
        
        <div>
          <label style={{ fontSize: '0.9rem', color: 'var(--theme-text-main)', fontWeight: 600 }}>Magnify</label>
          <input type="range" min="1" max="3" step="0.01" value={scale} onChange={e => setScale(parseFloat(e.target.value))} style={{ width: '100%', cursor: 'pointer' }} />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button onClick={handleSave} style={{ flex: 1, padding: '1rem', background: 'var(--theme-text-royal)', color: 'white', border: 'none', borderRadius: '0.75rem', cursor: 'pointer', fontWeight: 600, fontSize: '1.1rem' }}>Confirm Frame</button>
          <button onClick={onCancel} style={{ flex: 1, padding: '1rem', background: 'transparent', border: '2px solid var(--theme-text-royal)', color: 'var(--theme-text-royal)', borderRadius: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>Discard</button>
        </div>
      </div>
    </div>
  )
}
