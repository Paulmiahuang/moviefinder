import type { VercelRequest, VercelResponse } from '@vercel/node'

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || ''
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'

async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'text/html,application/xhtml+xml',
      'Accept-Language': 'zh-CN,zh;q=0.9',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
  })
  return res.text()
}

function extractTitle(html: string): string | null {
  // Try og:title
  const ogMatch = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)
  if (ogMatch) return ogMatch[1].trim()

  // Try <title>
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i)
  if (titleMatch) return titleMatch[1].trim()

  return null
}

async function askDeepSeek(text: string): Promise<string | null> {
  if (!DEEPSEEK_KEY) return null

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DEEPSEEK_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [{
        role: 'user',
        content: `以下是一段来自社交媒体帖子的文本。如果文本中明确提到了某部电影的名字，请只返回该电影的中文名称。如果没有提到电影，返回"未找到"。不要返回任何其他内容。\n\n文本内容：\n${text.substring(0, 2000)}`,
      }],
      max_tokens: 50,
    }),
    signal: AbortSignal.timeout(15000),
  })

  const json = await response.json() as any
  const result = json.choices?.[0]?.message?.content?.trim()
  if (!result || result === '未找到') return null
  return result
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const url = req.query.url as string
  if (!url) return res.status(400).json({ error: 'Missing url' })

  try {
    const html = await fetchPage(url)
    let title = extractTitle(html)

    // Clean up common patterns
    if (title) {
      // Xiaohongshu titles often have emojis and tags
      title = title.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FEFF}]/gu, '').trim()
      // Remove hashtags
      title = title.replace(/#\S+/g, '').trim()
      // Remove "小红书" suffix
      title = title.replace(/\s*[-–—|·•]\s*小红书.*$/i, '').trim()

      // Try patterns
      const m1 = title.match(/《(.+?)》/)
      if (m1) return res.json({ title: m1[1] })

      const m2 = title.match(/(.+?)\s*[-|]\s*(Official Trailer|预告|片段|花絮)/i)
      if (m2) return res.json({ title: m2[1].trim() })

      const m3 = title.match(/(.+?)\s*\(\d{4}\)/)
      if (m3) return res.json({ title: m3[1].trim() })
    }

    // If simple extraction failed and we have a title, try DeepSeek
    if (title && DEEPSEEK_KEY) {
      const dsResult = await askDeepSeek(title + '\n' + (html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i)?.[1] || ''))
      if (dsResult) return res.json({ title: dsResult })
    }

    // For Xiaohongshu, extract any text content
    if (url.includes('xiaohongshu.com')) {
      const bodyText = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      const textContent = bodyText.substring(0, 3000)

      if (DEEPSEEK_KEY) {
        const dsResult = await askDeepSeek(textContent)
        if (dsResult) return res.json({ title: dsResult })
      }

      // Fallback: look for movie patterns in body text
      const movieMatch = textContent.match(/《(.+?)》/)
      if (movieMatch) return res.json({ title: movieMatch[1] })
    }

    res.json({ title: title || null })
  } catch {
    res.status(422).json({ error: '无法解析链接' })
  }
}
