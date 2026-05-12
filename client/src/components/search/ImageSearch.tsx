import { useState, useRef, useEffect, type ChangeEvent, type ClipboardEvent } from 'react'

interface Props {
  onSearch: (file: File) => void
}

export function ImageSearch({ onSearch }: Props) {
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  function handleFile(f: File) {
    if (!f.type.startsWith('image/')) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) handleFile(f)
  }

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    function handlePaste(e: Event) {
      const ce = e as unknown as ClipboardEvent
      const items = ce.clipboardData?.items
      if (!items) return
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const blob = items[i].getAsFile()
          if (blob) handleFile(blob)
          break
        }
      }
    }

    el.addEventListener('paste', handlePaste)
    return () => el.removeEventListener('paste', handlePaste)
  }, [])

  function handleSubmit() {
    if (!file) return
    onSearch(file)
  }

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      {preview ? (
        <img src={preview} alt="预览" style={{ width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 12 }} />
      ) : (
        <label
          style={{
            width: '100%', height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px dashed var(--color-separator)', borderRadius: 12,
            color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 15,
            flexDirection: 'column', gap: 8,
          }}
        >
          <span style={{ fontSize: 32 }}>📷</span>
          点击上传或直接粘贴截图
          <input type="file" accept="image/*" onChange={handleChange} style={{ display: 'none' }} />
        </label>
      )}

      {file && (
        <button onClick={handleSubmit} style={{ width: '100%' }}>
          DeepSeek 识别电影
        </button>
      )}
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
        支持海报、截图、剧照，DeepSeek AI 自动识别
      </p>
    </div>
  )
}
