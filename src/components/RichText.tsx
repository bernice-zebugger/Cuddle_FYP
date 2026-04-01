'use client'

import { useRef, useEffect } from 'react'

interface RichTextProps {
  value: string
  onChange: (val: string) => void
  placeholder?: string
}

export default function RichText({ value, onChange, placeholder }: RichTextProps) {
  const editorRef = useRef<HTMLDivElement>(null)

  // Only update HTML if the content differs from what the user is typing, to avoid cursor jumps
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || ''
    }
  }, [value])

  const exec = (cmd: string, val: string | undefined = undefined) => {
    document.execCommand(cmd, false, val)
    editorRef.current?.focus()
    onChange(editorRef.current?.innerHTML || '')
  }

  return (
    <div style={{ width: '100%', border: '2px solid var(--theme-border)', borderRadius: '1rem', overflow: 'hidden', background: 'var(--theme-input)' }}>
      {/* TOOLBAR */}
      <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', background: 'var(--theme-bg)', borderBottom: '2px solid var(--theme-border)', flexWrap: 'wrap', alignItems: 'center' }}>
        
        <button type="button" onClick={() => exec('bold')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer', fontWeight: 'bold' }}>B</button>
        <button type="button" onClick={() => exec('italic')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer', fontStyle: 'italic' }}>I</button>
        <button type="button" onClick={() => exec('underline')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer', textDecoration: 'underline' }}>U</button>
        <button type="button" onClick={() => exec('strikeThrough')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer', textDecoration: 'line-through' }}>S</button>
        
        <div style={{ width: '1px', height: '20px', background: '#ccc', margin: '0 0.5rem' }} />
        
        <button type="button" onClick={() => exec('subscript')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer' }}>X₂</button>
        <button type="button" onClick={() => exec('superscript')} style={{ padding: '0.25rem 0.75rem', borderRadius: '0.5rem', border: '1px solid #ccc', background: 'white', cursor: 'pointer' }}>X²</button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Ink:</span>
          <input 
            type="color" 
            onChange={(e) => exec('foreColor', e.target.value)} 
            style={{ padding: '0', cursor: 'pointer', width: '30px', height: '30px', border: 'none', borderRadius: '50%' }} 
            title="Choose Font Color"
          />
        </div>
      </div>

      {/* EDITOR */}
      <div 
        ref={editorRef}
        contentEditable
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        style={{ padding: '1.5rem', minHeight: '150px', outline: 'none', fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', color: 'var(--theme-text-main)' }}
        data-placeholder={placeholder}
      />
    </div>
  )
}
