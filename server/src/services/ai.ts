import OpenAI from 'openai';
import { config } from '../config.js';

let openai: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openai) {
    if (!config.openaiApiKey || config.openaiApiKey === 'sk-your-key-here') {
      throw new Error('OpenAI API key not configured');
    }
    openai = new OpenAI({ apiKey: config.openaiApiKey });
  }
  return openai;
}

export async function recognizeMovieFromImage(base64Image: string): Promise<string> {
  const client = getClient();
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: '这张图片来自一部电影的海报、截图或剧照。请只回复这部电影的中文名称，不要任何其他文字。如果你无法识别，回复"无法识别"。',
          },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } },
        ],
      },
    ],
    max_tokens: 50,
  });

  return response.choices[0]?.message?.content?.trim() || '无法识别';
}
