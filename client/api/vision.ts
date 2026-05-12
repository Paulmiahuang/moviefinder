import type { VercelRequest, VercelResponse } from '@vercel/node'

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || ''

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { image } = req.body || {}
  if (!image) return res.status(400).json({ error: 'Missing image' })

  if (!DEEPSEEK_KEY) {
    return res.status(500).json({ error: 'DeepSeek API key not configured' })
  }

  try {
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
          content: [
            { type: 'text', text: '这张图片是电影海报、截图或剧照。请只返回电影的中文名称，不要任何其他文字。无法识别则返回"无法识别"。' },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } },
          ],
        }],
        max_tokens: 50,
      }),
      signal: AbortSignal.timeout(15000),
    })

    const json = await response.json() as any
    const title = json.choices?.[0]?.message?.content?.trim() || '无法识别'
    res.json({ title })
  } catch {
    res.status(502).json({ error: '识别请求失败' })
  }
}
