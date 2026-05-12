import { useState, useRef, useEffect, type ChangeEvent, type ClipboardEvent } from 'react'

interface Props {
  onSearch: (file: File) => void
}

function resizeImage(file: File, maxSize = 1024): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img
      if (width <= maxSize && height <= maxSize) {
        resolve(file)
        return
      }
      const ratio = Math.min(maxSize / width, maxSize / height)
      width = Math.round(width * ratio)
      height = Math.round(height * ratio)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.85)
    }
    img.src = URL.createObjectURL(file)
  })
}

export function ImageSearch({ onSearch }: Props) {
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  function handleFile(f: File) {
    if (!f.type.startsWith('image/')) return
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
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

  async function handleSubmit() {
    if (!file) return
    const resized = await resizeImage(file)
    const resizedFile = new File([resized], file.name || 'image.jpg', { type: 'image/jpeg' })
    onSearch(resizedFile)
  }

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      {preview ? (
        <img src={preview} alt="预览" style={{ width: '100%', maxHeight: 300, objectFit: 'contain', borderRadius: 12 }} />
      ) : (
        <label
          style={{
            width: '100%',
            height: 160,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed var(--color-separator)',
            borderRadius: 12,
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            fontSize: 15,
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 32 }}>📷</span>
          点击上传或直接粘贴截图
          <input type="file" accept="image/*" onChange={handleChange} style={{ display: 'none' }} />
        </label>
      )}

      {file && (
        <button onClick={handleSubmit} style={{ width: '100%' }}>
          识别图片中的电影
        </button>
      )}
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
        支持海报、截图、剧照，AI 自动识别电影名称
      </p>
    </div>
  )
}
