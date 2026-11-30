// Runs after `vite build`. Creates dist/tools/<slug>/index.html for every tool,
// plus sitemap.xml and robots.txt. Set SITE_URL to your real domain.
import fs from 'node:fs';
import path from 'node:path';
import { baseGroups, slug } from '../src/tools-data.js';
import { extraGroups, toolFields } from '../src/extra-tools.js';
import { seoContent } from '../src/seo-content.js';

const SITE = (process.env.SITE_URL || 'https://knovel-seo.netlify.app').replace(/\/$/, '');
const dist = path.resolve('dist');
const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SERVER_CATS = new Set(['Website & Technical', 'Website Status & Meta', 'Domain Tools', 'AI Writing (needs AI backend)']);

const tools = [...baseGroups, ...extraGroups].flatMap(([cat, list]) => list.map(([name, desc, icon, kind]) => ({ name, desc, icon, kind, cat, slug: slug(name) })));
if (new Set(tools.map((t) => t.slug)).size !== tools.length) throw new Error('Duplicate tool slugs');

const serverSide = (t) => SERVER_CATS.has(t.cat) || ['web', 'yt_inspect', 'ideas'].includes(t.kind) || t.name === 'YouTube Title Generator';
const steps = (t) => {
  const f = toolFields(t.name);
  const s = f ? f.map(({ type, label }) => (type === 'f' || type === 'F' ? `Choose your file: ${label}` : type === 's' ? `Select: ${label}` : `Enter: ${label}`)) : [['web', 'yt_inspect'].includes(t.kind) ? 'Enter the website or video URL' : 'Paste or type your input'];
  return [...s, 'Press the run button', 'Read the result, then copy or download it'];
};

const page = (title, desc, url, ld, body) =>
  tpl
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${e(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/, () => `<meta name="description" content="${e(desc)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${url}" />`)
    .replace('</head>', () => `<meta property="og:title" content="${e(title)}" /><meta property="og:description" content="${e(desc)}" /><meta property="og:url" content="${url}" /><meta property="og:type" content="website" /><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>`)
    .replace('<div id="app"></div>', () => `<div id="app">${body}</div>`);

const write = (rel, html) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

for (const t of tools) {
  const url = `${SITE}/tools/${t.slug}/`;
  const extra = seoContent(t.name);
  const privacy = serverSide(t) ? 'Only the URL or text needed for the check is sent to our server to produce the result.' : 'It runs in your browser, so your input stays on your device.';
  const faq = [
    ...(extra ? extra.faq : []),
    [`Is ${t.name} free?`, 'Yes. It is free to use and you do not need an account.'],
    ['Is my data safe?', privacy],
    ['Does it work on mobile?', 'Yes. It works in modern mobile and desktop browsers.'],
  ];
  const related = tools.filter((o) => o.cat === t.cat && o !== t).slice(0, 6);
  const title = `${t.name} – Free Online Tool | KNOVEL SEO`;
  let desc = `${t.desc} Free, no sign-up. ${privacy}`;
  if (desc.length > 160) desc = desc.slice(0, 157) + '...';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebApplication', name: t.name, description: t.desc, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: t.name, item: url }] },
    ],
  };
  const body = `<main class="panel"><p><a href="/">← All tools</a></p><h1>${e(t.name)}</h1><p>${e(extra ? extra.intro : t.desc)}</p>${extra ? `<p>${e(extra.hindi)}</p>` : ''}<h2>How to use</h2><ol>${steps(t).map((s) => `<li>${e(s)}</li>`).join('')}</ol><h2>FAQ</h2>${faq.map(([q, a]) => `<h3>${e(q)}</h3><p>${e(a)}</p>`).join('')}<h2>Related tools</h2><ul>${related.map((r) => `<li><a href="/tools/${r.slug}/">${e(r.name)}</a></li>`).join('')}</ul></main>`;
  write(`tools/${t.slug}/index.html`, page(title, desc, url, ld, body));
}

const cats = [...new Set(tools.map((t) => t.cat))];
const homeBody = `<main><h1>KNOVEL SEO – Free SEO, PDF, Image and Text Tools</h1><p>${tools.length} free online tools. No sign-up needed.</p>${cats.map((c) => `<h2>${e(c)}</h2><ul>${tools.filter((t) => t.cat === c).map((t) => `<li><a href="/tools/${t.slug}/">${e(t.name)}</a></li>`).join('')}</ul>`).join('')}</main>`;
const homeLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'KNOVEL SEO', url: SITE + '/' };
const homeTitle = (tpl.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || 'KNOVEL SEO';
const homeDesc = ((tpl.match(/<meta\s+name="description"\s+content="([^"]*)"/) || [])[1]) || `${tools.length} free online tools.`;
write('index.html', page(homeTitle.replace(/&amp;/g, '&'), homeDesc, SITE + '/', homeLd, homeBody));

const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[SITE + '/', ...tools.map((t) => `${SITE}/tools/${t.slug}/`)].map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Prerendered ${tools.length} tool pages + sitemap.xml + robots.txt for ${SITE}`);
