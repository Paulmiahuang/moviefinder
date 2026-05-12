import axios from 'axios';

const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

export async function extractMovieName(url: string): Promise<string | null> {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname;

    if (hostname.includes('douyin.com')) {
      return extractDouyin(url);
    }
    if (hostname.includes('bilibili.com') || hostname.includes('b23.tv')) {
      return extractBilibili(url);
    }
    if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
      return extractYoutube(url);
    }
    return extractGeneric(url);
  } catch {
    return null;
  }
}

async function extractDouyin(url: string): Promise<string | null> {
  try {
    const res = await axios.get(url, {
      headers: { 'User-Agent': MOBILE_UA },
      maxRedirects: 5,
      timeout: 10000,
    });
    const html: string = res.data;
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch?.[1] || '';
    // Look for 《...》 patterns
    const movieMatch = title.match(/《(.+?)》/);
    if (movieMatch) return movieMatch[1];
    // Look for 电影... patterns
    const descMatch = html.match(/"desc"\s*:\s*"([^"]+)"/);
    if (descMatch) {
      const m = descMatch[1].match(/《(.+?)》/);
      if (m) return m[1];
    }
    return null;
  } catch {
    return null;
  }
}

async function extractBilibili(url: string): Promise<string | null> {
  try {
    const res = await axios.get(url, {
      headers: { 'User-Agent': MOBILE_UA },
      timeout: 10000,
    });
    const html: string = res.data;
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch?.[1] || '';
    // Pattern: 【电影】流浪地球, 电影解说《流浪地球》
    const m1 = title.match(/《(.+?)》/);
    if (m1) return m1[1];
    const m2 = title.match(/【电影】(.+?) /);
    if (m2) return m2[1].trim();
    return null;
  } catch {
    return null;
  }
}

async function extractYoutube(url: string): Promise<string | null> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    const res = await axios.get(oembedUrl, { timeout: 10000 });
    const title: string = res.data.title || '';
    // Try common patterns: "Movie Name - Official Trailer", "Movie Name | ..."
    const patterns = [
      /(.+?)\s*[-|]\s*Official Trailer/i,
      /(.+?)\s*[-|]\s*Trailer/i,
      /(.+?)\s*\(\d{4}\)/,
    ];
    for (const p of patterns) {
      const m = title.match(p);
      if (m) return m[1].trim();
    }
    return title.trim() || null;
  } catch {
    return null;
  }
}

async function extractGeneric(url: string): Promise<string | null> {
  try {
    const res = await axios.get(url, {
      headers: { 'User-Agent': MOBILE_UA },
      timeout: 10000,
    });
    const html: string = res.data;
    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const title = titleMatch?.[1] || '';
    const m = title.match(/《(.+?)》/);
    if (m) return m[1];
    return null;
  } catch {
    return null;
  }
}
