import type { VercelRequest, VercelResponse } from '@vercel/node'

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = req.query.url as string
  if (!url) {
    return res.status(400).json({ error: 'Missing url' })
  }

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': UA },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    })
    const html = await response.text()
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i)
    const title = titleMatch?.[1] || ''

    // Try to extract movie name
    const m1 = title.match(/《(.+?)》/)
    if (m1) return res.json({ title: m1[1] })

    const m2 = title.match(/(.+?)\s*[-|]\s*Official Trailer/i)
    if (m2) return res.json({ title: m2[1].trim() })

    const m3 = title.match(/(.+?)\s*\(\d{4}\)/)
    if (m3) return res.json({ title: m3[1].trim() })

    res.json({ title: title.trim() || null })
  } catch {
    res.status(422).json({ error: '无法解析链接' })
  }
}
