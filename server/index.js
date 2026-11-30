import express from 'express';
import helmet from 'helmet';
import dns from 'node:dns/promises';
import net from 'node:net';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 8787;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '1mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

function fallback(a, b) {
  return a ? a : b;
}

const blocked = new net.BlockList();
[['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16]].forEach(([addr, prefix]) => blocked.addSubnet(addr, prefix, 'ipv4'));
[['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10]].forEach(([addr, prefix]) => blocked.addSubnet(addr, prefix, 'ipv6'));

function isPrivateIp(ip) {
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  const addr = mapped ? mapped[1] : ip;
  return blocked.check(addr, net.isIPv6(addr) ? 'ipv6' : 'ipv4');
}

async function checkedUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Enter a valid website URL, including https://');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are supported');
  }
  if (url.username) {
    throw new Error('URLs containing login credentials are not allowed');
  }
  if (url.password) {
    throw new Error('URLs containing login credentials are not allowed');
  }
  const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (hostname === 'localhost') {
    throw new Error('This hostname is not allowed');
  }
  if (hostname.endsWith('.localhost')) {
    throw new Error('This hostname is not allowed');
  }
  if (hostname.endsWith('.local')) {
    throw new Error('This hostname is not allowed');
  }
  const addresses = net.isIP(hostname)
    ? [{ address: hostname }]
    : await dns.lookup(hostname, { all: true });
  if (!addresses.length) {
    throw new Error('Could not resolve website hostname');
  }
  for (const item of addresses) {
    if (isPrivateIp(item.address)) {
      throw new Error('Private or local network addresses are not allowed');
    }
  }
  return url;
}

function extractBalancedJson(text, startIdx) {
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = startIdx; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(startIdx, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function extractPlayerResponse(html) {
  const markers = [
    'var ytInitialPlayerResponse = ',
    'window["ytInitialPlayerResponse"] = ',
    'ytInitialPlayerResponse = ',
    '"ytInitialPlayerResponse":',
  ];
  for (const marker of markers) {
    const idx = html.indexOf(marker);
    if (idx !== -1) {
      const braceStart = html.indexOf('{', idx + marker.length);
      if (braceStart !== -1) {
        const parsed = extractBalancedJson(html, braceStart);
        if (parsed) return parsed;
      }
    }
  }
  return null;
}

function decodeJsonString(raw) {
  if (!raw) return '';
  try {
    return JSON.parse('"' + raw + '"');
  } catch {
    return raw.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
}

function formatDuration(secStr) {
  const total = Number(secStr);
  if (!total) return null;
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'KNOVEL SEO API' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'KNOVEL SEO API' });
});

app.get('/api/audit', async (req, res) => {
  try {
    const raw = fallback(req.query.url, '').trim();
    const normalized = /^https?:\/\//i.test(raw) ? raw : 'https://' + raw;
    const url = await checkedUrl(normalized);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let response;
    let current = url;
    const chain = [];
    try {
      for (let hop = 0; hop <= 10; hop++) {
        response = await fetch(current, {
          redirect: 'manual',
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KNOVELSEO-Audit/1.0)' },
        });
        const loc = response.headers.get('location');
        if (response.status >= 300 && response.status < 400 && loc) {
          chain.push({ url: current.href, status: response.status });
          if (hop === 10) throw new Error('Too many redirects');
          current = await checkedUrl(new URL(loc, current).href);
          continue;
        }
        break;
      }
    } finally {
      clearTimeout(timer);
    }
    const finalUrl = current.href;

    const headersObj = {};
    response.headers.forEach((v, k) => {
      headersObj[k] = v;
    });

    const contentType = fallback(response.headers.get('content-type'), '');
    if (!contentType.includes('text/html')) {
      return res.json({
        checkedUrl: url.href,
        finalUrl,
      redirectChain: chain,
        httpStatus: response.status,
        ok: response.ok,
        redirected: url.href !== finalUrl,
        contentType,
        headers: headersObj,
      });
    }

    const html = (await response.text()).slice(0, 2_000_000);
    const pick = (regex) => {
      const m = html.match(regex);
      if (m) {
        if (m[1]) {
          return m[1].replace(/\s+/g, ' ').trim();
        }
      }
      return null;
    };

    const title = pick(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const description = fallback(
      pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i),
      pick(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i)
    );
    const canonical = fallback(
      pick(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)/i),
      pick(/<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i)
    );
    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
      m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    );
    const h2Matches = html.match(/<h2\b[^>]*>/gi);
    const h2Count = h2Matches ? h2Matches.length : 0;
    const robots = pick(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)/i);
    const ogTitle = pick(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)/i);
    const images = fallback(html.match(/<img\b[^>]*>/gi), []);
    const missingAlt = images.filter((image) => !/\balt\s*=/.test(image)).length;
    const links = fallback(html.match(/<a\b[^>]*>/gi), []).length;

    res.json({
      checkedUrl: url.href,
      finalUrl,
      redirectChain: chain,
      redirected: url.href !== finalUrl,
      httpStatus: response.status,
      ok: response.ok,
      contentType,
      title,
      titleLength: title ? title.length : 0,
      metaDescription: description,
      descriptionLength: description ? description.length : 0,
      canonical,
      robotsMeta: robots,
      ogTitle,
      h1Count: h1.length,
      h1,
      h2Count,
      totalLinks: links,
      images: images.length,
      imagesMissingAlt: missingAlt,
      headers: headersObj,
      contentLengthBytes: Buffer.byteLength(html),
    });
  } catch (error) {
    res.status(400).json({
      error: error.name === 'AbortError' ? 'The website took too long to respond' : error.message,
    });
  }
});

app.get('/api/yt-inspect', async (req, res) => {
  try {
    const rawUrl = String(fallback(req.query.url, '')).trim();
    const idMatch = rawUrl.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
    const videoId = idMatch ? idMatch[1] : rawUrl;
    if (!videoId) {
      throw new Error('Enter a valid YouTube video URL or 11-character video ID');
    }
    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      throw new Error('Enter a valid YouTube video URL or 11-character video ID');
    }

    const watchUrl = `https://www.youtube.com/watch?v=${videoId}&hl=en`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let response;
    try {
      response = await fetch(watchUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+999',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    const html = await response.text();
    const player = extractPlayerResponse(html);
    const vd = player ? fallback(player.videoDetails, {}) : {};
    const micro =
      player && player.microformat && player.microformat.playerMicroformatRenderer
        ? player.microformat.playerMicroformatRenderer
        : {};

    const titleMeta = html.match(/<meta name="title" content="([^"]*)"/);
    const descJsonMatch = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
    const descMetaMatch = html.match(/<meta name="description" content="([^"]*)"/);
    const chMatch = html.match(/"channelId":"(UC[a-zA-Z0-9_-]{22})"/);
    const authorMatch = html.match(/"author":"([^"]*)"/);
    const viewMatch = html.match(/"viewCount":"(\d+)"/);
    const dateMatch = html.match(/"publishDate":"([^"]*)"/);
    const catMatch = html.match(/"category":"([^"]*)"/);
    const lenMatch = html.match(/"lengthSeconds":"(\d+)"/);
    const kwArrayMatch = html.match(/"keywords":\[([^\]]*)\]/);
    const monMatch = html.match(/"key":"is_monetization_enabled","value":"(true|false)"/);

    const title = fallback(vd.title, titleMeta ? titleMeta[1] : null);

    let description = fallback(vd.shortDescription, '');
    if (!description && descJsonMatch) {
      description = decodeJsonString(descJsonMatch[1]);
    }
    if (!description && descMetaMatch) {
      description = descMetaMatch[1];
    }

    const channelId = fallback(vd.channelId, chMatch ? chMatch[1] : null);
    const author = fallback(vd.author, authorMatch ? authorMatch[1] : null);
    const viewCount = fallback(vd.viewCount, viewMatch ? viewMatch[1] : null);
    const publishDate = fallback(micro.publishDate, dateMatch ? dateMatch[1] : null);
    const uploadDate = fallback(micro.uploadDate, publishDate);
    const category = fallback(micro.category, catMatch ? decodeJsonString(catMatch[1]) : null);
    const duration = formatDuration(fallback(vd.lengthSeconds, lenMatch ? lenMatch[1] : null));
    const isFamilySafe = typeof micro.isFamilySafe === 'boolean' ? micro.isFamilySafe : null;

    let keywords = Array.isArray(vd.keywords) ? vd.keywords : [];
    if (!keywords.length && kwArrayMatch) {
      try {
        keywords = JSON.parse('[' + kwArrayMatch[1] + ']');
      } catch {
        keywords = [];
      }
    }

    const isMonetizedFlag = monMatch ? monMatch[1] : null;
    const hasAdPlacements =
      player && Array.isArray(player.adPlacements)
        ? player.adPlacements.length > 0
        : /"adPlacements":\s*\[/.test(html);
    const likelyMonetized = isMonetizedFlag === 'true' ? true : hasAdPlacements;

    const streaming = player && player.streamingData ? player.streamingData : {};
    const combinedFormats = Array.isArray(streaming.formats) ? streaming.formats : [];
    const adaptiveFormats = Array.isArray(streaming.adaptiveFormats) ? streaming.adaptiveFormats : [];

    const mapStreamInfo = (f) => {
      const mimeFull = fallback(f.mimeType, '');
      const containerMatch = mimeFull.match(/^([^;]+)/);
      const codecMatch = mimeFull.match(/codecs="([^"]+)"/);
      const container = containerMatch ? containerMatch[1] : 'unknown';
      const codecs = codecMatch ? codecMatch[1] : 'N/A';
      const isAudio = container.startsWith('audio/');
      const sizeBytes = f.contentLength ? Number(f.contentLength) : null;
      const sizeMb = sizeBytes ? (sizeBytes / (1024 * 1024)).toFixed(1) + ' MB' : 'Variable';
      return {
        itag: f.itag,
        type: isAudio ? 'Audio' : f.audioQuality ? 'Video + Audio' : 'Video Only',
        quality: isAudio
          ? fallback(f.audioQuality, 'AUDIO').replace('AUDIO_QUALITY_', '')
          : fallback(f.qualityLabel, fallback(f.quality, 'N/A')),
        fps: isAudio ? null : fallback(f.fps, null),
        container,
        codecs,
        bitrateKbps: f.bitrate ? Math.round(Number(f.bitrate) / 1000) : null,
        approxSize: sizeMb,
      };
    };

    const streamSpecs = [...combinedFormats, ...adaptiveFormats].map(mapStreamInfo);

    res.json({
      videoId,
      watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      title,
      description,
      author,
      channelId,
      publishDate,
      uploadDate,
      category,
      duration,
      isFamilySafe,
      viewCount: viewCount ? Number(viewCount) : null,
      keywords,
      streamSpecs,
      monetizationEstimate: {
        likelyMonetized,
        isMonetizationEnabledFlag: fallback(isMonetizedFlag, 'not found'),
        adPlacementsDetected: hasAdPlacements,
        note: 'Checks public player ad configuration signals. Private YPP status is not exposed by YouTube.',
      },
      thumbnails: {
        maxres_1280x720: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
        sd_640x480: `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
        hq_480x360: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        mq_320x180: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
      },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/ai', async (req, res) => {
  try {
    const prompt = req.body.prompt;
    const model = fallback(req.body.model, 'qwen2.5:3b');
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }
    if (typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt must be text' });
    }
    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, prompt, stream: false }),
    });
    if (!response.ok) {
      throw new Error('Ollama unavailable');
    }
    const data = await response.json();
    res.json({ result: data.response });
  } catch (error) {
    res.status(503).json({ error: error.message });
  }
});


const norm = (r) => (/^https?:\/\//i.test(String(r).trim()) ? String(r).trim() : 'https://' + String(r).trim());
const fail = (res, e) => res.status(400).json({ error: e.name === 'AbortError' ? 'The website took too long to respond' : e.message });
const cleanDomain = (s) => String(s || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/^www\./, '');
const domainOk = (n) => /^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/.test(n) && !/\.(local|localhost|internal)$/.test(n);

async function safeFetch(value) {
  let current = await checkedUrl(value);
  const start = Date.now();
  for (let hop = 0; hop <= 5; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(current, {
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KNOVELSEO-Audit/1.0)' },
      });
      const loc = response.headers.get('location');
      if (response.status >= 300 && response.status < 400 && loc && hop < 5) {
        current = await checkedUrl(new URL(loc, current).href);
        continue;
      }
      return { response, finalUrl: current.href, ms: Date.now() - start };
    } finally {
      clearTimeout(timer);
    }
  }
}

app.get('/api/ping', async (req, res) => {
  try {
    const { response, finalUrl, ms } = await safeFetch(norm(req.query.url));
    res.json({ finalUrl, status: response.status, up: response.status < 500, ms, server: response.headers.get('server') });
  } catch (e) {
    if (e.name === 'TypeError' || e.code === 'ENOTFOUND') {
      return res.json({ up: false, status: 0, ms: 0, finalUrl: '', server: null, error: (e.cause && e.cause.code) || e.code || 'Connection failed' });
    }
    fail(res, e);
  }
});

app.get('/api/meta', async (req, res) => {
  try {
    const { response, finalUrl } = await safeFetch(norm(req.query.url));
    const html = (await response.text()).slice(0, 1_000_000);
    const tags = {};
    for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
      const a = {};
      for (const x of m[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[x[1].toLowerCase()] = x[2] ?? x[3];
      const k = String(a.property || a.name || '').toLowerCase();
      if (k && a.content !== undefined && !(k in tags)) tags[k] = a.content;
    }
    const pick = (r) => ((html.match(r) || [])[1] || '').replace(/\s+/g, ' ').trim() || null;
    res.json({
      finalUrl,
      status: response.status,
      tags,
      title: pick(/<title[^>]*>([\s\S]*?)<\/title>/i),
      canonical: pick(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']*)/i),
      lang: pick(/<html[^>]+lang=["']([^"']*)/i),
    });
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/domain', async (req, res) => {
  try {
    const name = cleanDomain(req.query.name);
    if (!domainOk(name)) throw new Error('Enter a valid domain like example.com');
    const r = await fetch('https://rdap.org/domain/' + name, { headers: { Accept: 'application/rdap+json' }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error('No public registration data found for this domain');
    const d = await r.json();
    const ev = (a) => ((d.events || []).find((e) => e.eventAction === a) || {}).eventDate || null;
    const reg = (d.entities || []).find((e) => (e.roles || []).includes('registrar'));
    const card = reg && reg.vcardArray && reg.vcardArray[1] ? reg.vcardArray[1].find((x) => x[0] === 'fn') : null;
    res.json({ name, registered: ev('registration'), updated: ev('last changed'), expires: ev('expiration'), registrar: card ? card[3] : null, nameservers: (d.nameservers || []).map((n) => n.ldhName) });
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/dns', async (req, res) => {
  try {
    const name = cleanDomain(req.query.name);
    if (!domainOk(name)) throw new Error('Enter a valid domain like example.com');
    const look = (t) => dns.resolve(name, t).catch(() => []);
    const [a, aaaa, ns, mx, txt] = await Promise.all([look('A'), look('AAAA'), look('NS'), look('MX'), look('TXT')]);
    res.json({ name, a, aaaa, ns, mx: mx.map((m) => `${m.priority} ${m.exchange}`), txt: txt.map((t) => t.join('')) });
  } catch (e) {
    fail(res, e);
  }
});

app.get('/api/download', async (req, res) => {
  try {
    const u = new URL(String(req.query.url || ''));
    if (u.protocol !== 'https:' || u.hostname !== 'i.ytimg.com') throw new Error('Only YouTube thumbnails can be downloaded here.');
    const r = await fetch(u, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error('Image not available');
    res.setHeader('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.setHeader('Content-Disposition', `attachment; filename="${String(req.query.name || 'thumbnail.jpg').replace(/[^\w.-]/g, '_')}"`);
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    fail(res, e);
  }
});

app.listen(PORT, () => {
  console.log(`KNOVEL SEO API running on port ${PORT}`);
});
