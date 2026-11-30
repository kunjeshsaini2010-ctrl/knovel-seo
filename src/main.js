import './style.css';
import { extraGroups, xForm, xRun } from './extra-tools.js';

const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '';

const baseGroups = [
  [
    'SEO Scoring & Content',
    [
      ['SEO Content Optimizer & Scorer', 'Score content 0–100 with visual audit checks for keyword, headings & length.', '★', 'scorer'],
      ['Word Counter', 'Count words, characters, sentences and paragraphs.', 'Aa', 'text'],
      ['Character Counter', 'Count characters with and without spaces.', '#', 'text'],
      ['Keyword Density Checker', 'Measure keyword frequency and percentage in supplied text.', '⌕', 'text'],
      ['Case Converter', 'Convert text to upper, lower, title or sentence case.', 'Aa', 'text'],
      ['Remove Duplicate Lines', 'Remove repeated lines while preserving order.', '≡', 'text'],
      ['Text to Slug', 'Create a URL-friendly slug from text.', '↗', 'text'],
      ['Reading Time Calculator', 'Estimate reading and speaking time from word count.', '◷', 'text'],
    ],
  ],
  [
    'Meta & On-page SEO',
    [
      ['SERP Snippet Preview', 'Live Google search snippet preview with character counters.', '▣', 'meta'],
      ['Meta Title Preview', 'Check SEO title pixel/character width and SERP appearance.', 'T', 'meta'],
      ['Meta Description Checker', 'Check meta description length and snippet preview.', '▤', 'meta'],
      ['Robots.txt Generator', 'Generate a valid robots.txt file from your rules.', '⌘', 'meta'],
      ['XML Sitemap Generator', 'Generate valid sitemap.xml from your URLs.', '⌗', 'meta'],
      ['Schema JSON-LD Builder', 'Build valid Organization or Article JSON-LD markup.', '{}', 'meta'],
    ],
  ],
  [
    'YouTube SEO & Creator Tools',
    [
      ['YouTube Video Metadata Inspector', 'Extract & copy title, full description, all tags, category, duration & views.', 'ℹ', 'yt_inspect'],
      ['YouTube Stream & Format Analyzer', 'Inspect available resolutions (4K/1080p), FPS, codecs & audio bitrates.', '⚙', 'yt_inspect'],
      ['YouTube Thumbnail Downloader', 'Download full-quality HD/SD thumbnails directly to your device.', '🖼', 'yt_thumb'],
      ['YouTube Monetization Checker', 'Inspect public ad signals and monetization indicators for a video.', '₹', 'yt_inspect'],
      ['YouTube Title Generator', 'Generate high-CTR YouTube title ideas for your topic.', '▶', 'yt'],
      ['YouTube Description Builder', 'Create a structured SEO video description template.', '▤', 'yt'],
      ['YouTube Tags Formatter', 'Clean, deduplicate and format YouTube video tags.', '#', 'yt'],
      ['Hashtag Generator', 'Generate niche hashtag variations for YouTube & social posts.', '#', 'yt'],
      ['YouTube Thumbnail Checklist', 'Interactive pre-publish quality checklist for thumbnails.', '▧', 'yt_check'],
    ],
  ],
  [
    'Website & Technical',
    [
      ['Live Website SEO Audit', 'Fetch any public URL and audit title, meta, headings & alt tags.', '◎', 'web'],
      ['HTTP Header Inspector', 'Inspect live HTTP response headers and caching directives.', '⇄', 'web'],
      ['Redirect Checker', 'Trace final destination URL and HTTP redirect status.', '↪', 'web'],
      ['Canonical URL Checker', 'Inspect canonical tag and robots directives on a live URL.', '⌁', 'web'],
      ['URL Encoder / Decoder', 'Encode or decode URL query components safely.', '%', 'codec'],
    ],
  ],
  [
    'Keyword & Planning',
    [
      ['Long-tail Keyword Ideas', 'Expand seed keywords into long-tail search phrases.', '⌕', 'ideas'],
      ['FAQ Generator', 'Generate structured FAQ questions & answer outlines.', '?', 'ideas'],
      ['Blog Outline Generator', 'Create an SEO-structured H1/H2/H3 article outline.', '☷', 'ideas'],
      ['Meta Title Ideas', 'Generate distinct click-worthy SEO title variations.', 'T', 'ideas'],
    ],
  ],
  [
    'Utilities',
    [
      ['URL Validator', 'Validate URL syntax, protocol, host and path.', '✓', 'util'],
      ['Email Validator', 'Validate email address format and domain syntax.', '✉', 'util'],
      ['JSON Formatter', 'Validate, format and pretty-print JSON payloads.', '{}', 'util'],
      ['Base64 Encoder / Decoder', 'Encode or decode UTF-8 text to Base64.', '⇄', 'codec'],
      ['HTML Entity Encoder', 'Encode or decode special HTML characters safely.', '&', 'codec'],
    ],
  ],
];
const groups = [...baseGroups, ...extraGroups];

const allTools = groups.flatMap((g) =>
  g[1].map((t) => ({ name: t[0], desc: t[1], icon: t[2], kind: t[3], category: g[0] }))
);

const app = document.querySelector('#app');
let apiOnline = false;

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function fallback(a, b) {
  return a ? a : b;
}

function extractYtId(raw) {
  const clean = String(fallback(raw, '')).trim();
  const m = clean.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean;
  return null;
}

async function checkApiHealth() {
  try {
    const r = await fetch(API_BASE + '/api/health');
    apiOnline = r.ok;
  } catch {
    apiOnline = false;
  }
  const badge = document.querySelector('#api-status');
  if (badge) {
    badge.textContent = apiOnline ? '● Backend API Connected' : '○ Offline Mode (Backend API unreachable)';
    badge.className = apiOnline ? 'pill ok' : 'pill';
  }
}

async function callApi(path, options) {
  let r;
  try {
    r = await fetch(API_BASE + path, options);
  } catch {
    throw Error('Cannot reach the backend API. Start it with "npm run server", or set VITE_API_URL to your deployed API.');
  }
  let data = null;
  try {
    data = await r.json();
  } catch {
    data = null;
  }
  if (!data) throw Error('Backend API did not return valid JSON (the API URL may be wrong).');
  if (!r.ok) throw Error(fallback(data.error, 'Request failed.'));
  return data;
}

function shell(content, activeCat = null) {
  app.innerHTML = `<div class="shell"><aside class="side"><div class="brand">KNOVEL <span>SEO</span></div><div class="nav ${
    activeCat === null ? 'active' : ''
  }" data-home>⌂ &nbsp; All Tools (${allTools.length})</div><div class="navlabel">CATEGORIES</div>${groups
    .map(
      (g) =>
        `<div class="nav ${activeCat === g[0] ? 'active' : ''}" data-cat="${esc(g[0])}">✦ &nbsp; ${esc(g[0])}</div>`
    )
    .join('')}<div class="navlabel">SYSTEM STATUS</div><div class="nav" data-home>⚡ &nbsp; ${
    allTools.length
  } Tools Ready</div></aside><main class="main"><div class="top"><span class="pill">✦ KNOVEL SEO Studio</span><div class="gs-wrap"><input id="gsearch" class="search" placeholder="Search all tools..." autocomplete="off"><div id="gres" class="gs-res" hidden></div></div><span id="api-status" class="${
    apiOnline ? 'pill ok' : 'pill'
  }">${
    apiOnline ? '● Backend API Connected' : '○ Checking API...'
  }</span></div>${content}<div class="foot">© ${new Date().getFullYear()} KNOVEL SEO · Professional SEO & Creator Suite.</div></main></div>`;
  app.querySelectorAll('[data-home]').forEach((el) => (el.onclick = home));
  app.querySelectorAll('[data-cat]').forEach((x) => (x.onclick = () => showCategory(x.dataset.cat)));
  checkApiHealth();
  wireGlobalSearch();
}

function wireGlobalSearch() {
  const inp = app.querySelector('#gsearch'),
    box = app.querySelector('#gres');
  inp.oninput = () => {
    const q = inp.value.trim().toLowerCase();
    const hits = q ? allTools.filter((t) => (t.name + ' ' + t.desc + ' ' + t.category).toLowerCase().includes(q)).slice(0, 8) : [];
    box.hidden = !hits.length;
    box.innerHTML = hits.map((t) => `<div data-hit="${esc(t.name)}">${t.icon} ${esc(t.name)} <span class="muted">· ${esc(t.category)}</span></div>`).join('');
    box.querySelectorAll('[data-hit]').forEach((el) => (el.onclick = () => openTool(allTools.find((t) => t.name === el.dataset.hit))));
  };
}

function home() {
  shell(
    `<section class="hero"><div class="eyebrow">SEO & CREATOR WORKSPACE</div><h1>Optimize content &amp; sites<br><span class="gradient">with precision.</span></h1><p class="sub">Run live technical SEO audits, score articles, preview Google SERP snippets, inspect YouTube metadata &amp; stream specs and download full-resolution thumbnails.</p><input id="search" class="search" placeholder="Search ${allTools.length} tools (e.g. Metadata, Stream, Scorer, Audit, Thumbnail)..."></section><div class="sectionhead"><h2>All SEO &amp; Creator Tools</h2><span class="muted">${allTools.length} tools available</span></div><div id="toolgrid" class="grid">${allTools
      .map(toolCard)
      .join('')}</div>`
  );
  app.querySelector('#search').oninput = (e) => {
    const q = e.target.value.toLowerCase();
    app.querySelector('#toolgrid').innerHTML = allTools
      .filter((t) => (t.name + t.desc + t.category).toLowerCase().includes(q))
      .map(toolCard)
      .join('');
    wireCards();
  };
  wireCards();
}

function toolCard(t) {
  return `<article class="tool" data-tool="${esc(t.name)}"><div class="ico">${t.icon}</div><h3>${esc(
    t.name
  )}</h3><p>${esc(t.desc)}</p><span class="tag">${esc(t.category)}</span></article>`;
}

function wireCards() {
  app.querySelectorAll('[data-tool]').forEach(
    (el) => (el.onclick = () => openTool(allTools.find((t) => t.name === el.dataset.tool)))
  );
}

function showCategory(cat) {
  const ts = allTools.filter((t) => t.category === cat);
  shell(
    `<span class="back" data-back>← Back to all tools</span><div class="hero"><div class="eyebrow">CATEGORY</div><h1>${esc(
      cat
    )}</h1><p class="sub">${ts.length} specialized tools in this category.</p></div><div class="grid">${ts
      .map(toolCard)
      .join('')}</div>`,
    cat
  );
  app.querySelector('[data-back]').onclick = home;
  wireCards();
}

function openTool(t) {
  shell(
    `<span class="back" data-back>← Back to all tools</span><div class="panel"><div class="eyebrow">${esc(
      t.category
    )}</div><h2>${esc(t.name)}</h2><p class="muted">${esc(t.desc)}</p><div id="form">${toolForm(
      t
    )}</div><div id="output" aria-live="polite"></div></div>`,
    t.category
  );
  app.querySelector('[data-back]').onclick = home;
  app.querySelector('#run').onclick = () => runTool(t);
}

function toolForm(t) {
  const k = t.name;
  if (t.kind === 'x') return xForm(t.name);
  if (t.kind === 'scorer')
    return `<label class="field">Target Focus Keyword</label><input class="input" id="kw" placeholder="e.g. technical seo audit"><label class="field">SEO Page Title (optional)</label><input class="input" id="title" placeholder="Complete Technical SEO Audit Guide (2026)"><label class="field">Meta Description (optional)</label><input class="input" id="desc" placeholder="Learn how to run a complete technical SEO audit step by step..."><label class="field">Article / Page Content</label><textarea id="input" rows="8" placeholder="Paste your article content here (use # and ## for headings)..."></textarea><button class="btn" id="run">Analyze &amp; Score Content</button>`;
  if (t.kind === 'yt_thumb')
    return `<label class="field">YouTube Video URL or Video ID</label><input class="input" id="url" placeholder="https://www.youtube.com/watch?v=v4KxtdrOceE"><button class="btn" id="run">Load Full-Quality Thumbnails</button>`;
  if (t.kind === 'yt_inspect')
    return `<label class="field">YouTube Video URL or Video ID</label><input class="input" id="url" placeholder="https://www.youtube.com/watch?v=v4KxtdrOceE"><button class="btn" id="run">Run Live YouTube Inspection</button>`;
  if (t.kind === 'yt_check')
    return `<p class="muted">Check off each item before publishing your YouTube thumbnail:</p><div class="card-ui"><label style="display:block;margin:8px 0;"><input type="checkbox" class="chk"> Single clear focal point (face or object)</label><label style="display:block;margin:8px 0;"><input type="checkbox" class="chk"> High contrast &amp; readable at 150px mobile width</label><label style="display:block;margin:8px 0;"><input type="checkbox" class="chk"> Maximum 3–4 punchy words (not repeating the video title)</label><label style="display:block;margin:8px 0;"><input type="checkbox" class="chk"> Avoids bottom-right corner (covered by timestamp badge)</label><label style="display:block;margin:8px 0;"><input type="checkbox" class="chk"> Accurately represents the video content</label></div><button class="btn" id="run">Calculate Readiness Score</button>`;
  if (t.kind === 'web')
    return `<label class="field">Public Website URL</label><input class="input" id="url" placeholder="https://example.com"><button class="btn" id="run">Run Live Inspection</button>`;
  if (t.kind === 'util' && k.includes('JSON'))
    return `<label class="field">JSON Payload</label><textarea id="input" rows="7" placeholder='{"site":"KNOVEL SEO","tools":148,"active":true}'></textarea><button class="btn" id="run">Validate &amp; Format JSON</button>`;
  if (t.kind === 'codec')
    return `<label class="field">Input Text</label><textarea id="input" rows="5" placeholder="Enter text to encode or decode..."></textarea><label class="field">Operation</label><select id="mode"><option value="enc">Encode</option><option value="dec">Decode</option></select><button class="btn" id="run">Convert</button>`;
  if (t.kind === 'meta' && k.includes('Robots'))
    return `<label class="field">User-agent</label><input class="input" id="agent" value="*"><label class="field">Disallow paths (one per line)</label><textarea id="paths" rows="4" placeholder="/admin/&#10;/private/&#10;/cart/"></textarea><label class="field">Sitemap URL (optional)</label><input class="input" id="sitemap" placeholder="https://example.com/sitemap.xml"><button class="btn" id="run">Generate robots.txt</button>`;
  if (t.kind === 'meta' && k.includes('Sitemap'))
    return `<label class="field">Absolute URLs (one per line)</label><textarea id="input" rows="6" placeholder="https://example.com/&#10;https://example.com/blog&#10;https://example.com/contact"></textarea><button class="btn" id="run">Generate XML Sitemap</button>`;
  if (t.kind === 'meta' && k.includes('Schema'))
    return `<label class="field">Schema Type</label><select id="type"><option>Organization</option><option>Article</option></select><label class="field">Name / Headline</label><input class="input" id="name" placeholder="KNOVEL SEO"><label class="field">Website / Article URL</label><input class="input" id="url" placeholder="https://example.com"><label class="field">Description</label><textarea id="desc" rows="3" placeholder="Brief description for structured data..."></textarea><button class="btn" id="run">Generate JSON-LD</button>`;
  if (t.kind === 'meta')
    return `<label class="field">Page Title (recommended: 50–60 chars)</label><input class="input" id="title" maxlength="300" placeholder="Best SEO Tools for Creators in 2026 | KNOVEL SEO"><label class="field">Page URL</label><input class="input" id="url" placeholder="https://example.com/seo-tools"><label class="field">Meta Description (recommended: 120–160 chars)</label><textarea id="desc" rows="3" placeholder="Discover free SEO audit, keyword scoring, and YouTube optimization utilities to grow your organic traffic."></textarea><button class="btn" id="run">Generate Live SERP Preview</button>`;
  if (t.kind === 'text')
    return `<label class="field">Text Input</label><textarea id="input" rows="7" placeholder="Paste or type your text here..."></textarea>${
      k === 'Case Converter'
        ? `<label class="field">Target Case</label><select id="mode"><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option></select>`
        : ''
    }<button class="btn" id="run">Process Text</button>`;
  if (k === 'YouTube Tags Formatter')
    return `<label class="field">Tags (comma or line separated)</label><textarea id="input" rows="6" placeholder="seo, #youtube seo, seo tips"></textarea><button class="btn" id="run">Format Tags</button>`;
  const isAiKind = t.kind === 'yt' ? true : t.kind === 'ideas';
  if (isAiKind)
    return `<label class="field">Topic / Primary Keyword</label><input class="input" id="topic" placeholder="e.g. technical seo checklist"><label class="field">Target Audience (optional)</label><input class="input" id="audience" placeholder="e.g. bloggers and YouTube creators"><label class="field">Additional Context (optional)</label><textarea id="input" rows="3" placeholder="Add key points, tone, or details..."></textarea><button class="btn" id="run">${
      t.kind === 'yt' ? 'Generate YouTube Draft' : 'Generate SEO Ideas'
    }</button>`;
  return `<label class="field">Input</label><textarea id="input" rows="5" placeholder="Enter text or URL..."></textarea><button class="btn" id="run">Run Tool</button>`;
}

const val = (id) => {
  const el = app.querySelector('#' + id);
  return el ? el.value : '';
};

const REPORT = new Set(['Word Counter', 'Character Counter', 'Reading Time Calculator', 'Keyword Density Checker', 'URL Validator', 'Email Validator', 'Line Counter', 'Readability Score (Flesch)', 'Headline Analyzer', 'URL Length Checker', 'Social Post Length Checker', 'Check Server Status', 'Is It Down', 'Online Ping Website Tool', 'Open Graph Checker', 'Meta Tags Analyzer', 'Mobile Friendly Test', 'Website SEO Score Checker', 'Domain Age Checker', 'Domain Hosting Checker', 'Age Calculator', 'Hours Calculator', 'Date Difference Calculator', 'Temperature Converter', 'Length Converter', 'What Is My Browser', 'Small Text Generator', 'Invisible Character Generator', 'YouTube Thumbnail Checklist', 'Percentage Calculator']);
let currentTool = '';

function saveFile(content, name, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const isCode = (o) => /^\s*[<{[]/.test(o) || /^(User-agent:|Redirect 301)/m.test(o);

function fileNameFor(o) {
  if (/^\s*<\?xml/.test(o)) return 'sitemap.xml';
  if (/^User-agent:/m.test(o)) return 'robots.txt';
  if (/^Redirect 301/m.test(o)) return '.htaccess';
  if (/^\s*</.test(o)) return 'snippet.html';
  if (/^\s*[{[]/.test(o)) return 'result.json';
  return (currentTool || 'result').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.txt';
}

function prettyBody(out) {
  if (isCode(out)) return `<pre class="code">${esc(out)}</pre>`;
  if (!REPORT.has(currentTool)) return `<div class="result">${esc(out)}</div>`;
  const sc = out.match(/(\d+)\s*\/\s*100/);
  const head = sc
    ? `<div class="big">${sc[1]}<small> / 100</small></div><div class="score-bar"><div class="score-fill" style="width:${Math.min(100, +sc[1])}%;background:${+sc[1] >= 80 ? 'var(--ok)' : +sc[1] >= 50 ? 'var(--warn)' : 'var(--bad)'}"></div></div>`
    : '';
  const rows = out.split('\n').map((l) => {
    if (!l.trim()) return '<div class="gap"></div>';
    let r = l.match(/^(✔|✘|⚠)\s*(.*)$/);
    if (r) {
      const kv = r[2].match(/^([^:]{1,40}):\s*(.+)$/);
      return `<div class="row ${r[1] === '✔' ? 'ok' : r[1] === '✘' ? 'bad' : 'warn'}"><span class="ic">${r[1]}</span><span>${kv ? `<b>${esc(kv[1])}</b> · ${esc(kv[2])}` : esc(r[2])}</span></div>`;
    }
    r = l.match(/^([^:]{1,45}):\s+(.+)$/);
    if (r) return `<div class="row"><span class="lbl">${esc(r[1])}</span><span class="val">${esc(r[2])}</span></div>`;
    return `<div class="note">${esc(l)}</div>`;
  });
  return `<div class="report">${head}${rows.join('')}</div>`;
}

function showText(out) {
  const box = app.querySelector('#output');
  if (/^ERROR: /.test(out)) {
    box.innerHTML = `<div class="alert">⚠ ${esc(out.slice(7))}</div>`;
    return;
  }
  box.innerHTML = `${prettyBody(out)}<div class="actions"><button class="btn secondary" id="copy">Copy Result</button><button class="btn" id="dlres">⬇ Download</button></div>`;
  app.querySelector('#copy').onclick = () => {
    navigator.clipboard.writeText(out);
    const btn = app.querySelector('#copy');
    btn.textContent = '✓ Copied to Clipboard';
    setTimeout(() => (btn.textContent = 'Copy Result'), 1800);
  };
  app.querySelector('#dlres').onclick = () => saveFile(out, fileNameFor(out));
}

function wireCopyButtons(container, copyMap) {
  container.querySelectorAll('[data-copy-key]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.copyKey;
      const textToCopy = fallback(copyMap[key], '');
      navigator.clipboard.writeText(textToCopy);
      const orig = btn.textContent;
      btn.textContent = '✓ Copied';
      setTimeout(() => (btn.textContent = orig), 1600);
    };
  });
}

function attachDirectDownloads(container, id) {
  container.querySelectorAll('[data-dl-url]').forEach((btn) => {
    btn.onclick = async () => {
      const orig = btn.textContent;
      btn.textContent = 'Downloading...';
      btn.disabled = true;
      try {
        let res = await fetch(btn.dataset.dlUrl);
        if (!res.ok) {
          res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
        }
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = btn.dataset.dlName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
      } catch {
        if (apiOnline) {
          const a = document.createElement('a');
          a.href = `${API_BASE}/api/download?name=${encodeURIComponent(btn.dataset.dlName)}&url=${encodeURIComponent(btn.dataset.dlUrl)}`;
          document.body.appendChild(a);
          a.click();
          a.remove();
        } else {
          window.open(btn.dataset.dlUrl, '_blank', 'noopener,noreferrer');
        }
      } finally {
        btn.textContent = orig;
        btn.disabled = false;
      }
    };
  });
}

function buildSmartFallback(toolName, topic, aud, detail) {
  const audience = fallback(aud, 'creators and website owners');
  const t = topic.trim();
  if (toolName === 'YouTube Title Generator') {
    return [
      `1. How to Master ${t} in 2026 (Step-by-Step Guide)`,
      `2. ${t}: 7 Mistakes Beginners Always Make`,
      `3. The Complete ${t} Blueprint for ${audience}`,
      `4. Why Most People Fail at ${t} (And How to Fix It)`,
      `5. ${t} Explained in 10 Minutes — Full Breakdown`,
      `6. I Tested the Best ${t} Strategies — Here Are the Results`,
      `7. ${t} Checklist: Everything You Need Before Starting`,
      `8. Stop Doing ${t} Wrong — Use This Method Instead`,
      `9. From Zero to Pro: ${t} Full Tutorial`,
      `10. Top 5 Free Tools for ${t} You Should Use Today`,
    ].join('\n');
  }
  if (toolName === 'Long-tail Keyword Ideas') {
    return [
      `INFORMATIONAL INTENT:`,
      `• how to learn ${t} step by step`,
      `• what is ${t} and how does it work`,
      `• ${t} complete guide for beginners`,
      `• common ${t} mistakes to avoid`,
      `• ${t} best practices checklist`,
      ``,
      `COMMERCIAL / COMPARISON INTENT:`,
      `• best ${t} tools for ${audience}`,
      `• free vs paid ${t} software`,
      `• top ${t} templates and examples`,
      `• ${t} workflow for small teams`,
      `• fastest way to improve ${t} results`,
    ].join('\n');
  }
  if (toolName === 'FAQ Generator') {
    return [
      `Q1: What is ${t} and why does it matter?`,
      `A: Explain the core concept of ${t} and its direct impact on ${audience}.`,
      ``,
      `Q2: How long does it take to see results from ${t}?`,
      `A: Outline realistic timelines, quick wins, and long-term milestones.`,
      ``,
      `Q3: What are the most common mistakes with ${t}?`,
      `A: Highlight top pitfalls beginners make and how to avoid them.`,
      ``,
      `Q4: Which tools are best for ${t}?`,
      `A: Recommend practical free and paid utilities suited for ${audience}.`,
    ].join('\n');
  }
  if (toolName === 'Blog Outline Generator') {
    return [
      `H1: The Complete Guide to ${t} for ${audience}`,
      ``,
      `H2: What is ${t}? (Core Concepts & Benefits)`,
      `  H3: Why ${t} Matters Right Now`,
      `  H3: Key Terminology Every Beginner Should Know`,
      ``,
      `H2: Step-by-Step ${t} Strategy`,
      `  H3: Step 1 — Research & Preparation`,
      `  H3: Step 2 — Execution & Optimization`,
      `  H3: Step 3 — Measuring Performance`,
      ``,
      `H2: Common ${t} Mistakes to Avoid`,
      `H2: Frequently Asked Questions About ${t}`,
      `H2: Conclusion & Next Steps`,
      detail ? `\nContext included: ${detail}` : '',
    ].join('\n');
  }
  return [
    `1. ${t}: Complete Guide & Best Practices (2026)`,
    `2. How to Improve ${t} Fast — Actionable Checklist`,
    `3. ${t} for ${audience}: Everything You Need to Know`,
    `4. 7 Proven ${t} Tips That Actually Work`,
    `5. ${t} Explained: Step-by-Step Tutorial`,
  ].join('\n');
}

async function runTool(t) {
  const k = t.name;
  currentTool = k;
  const runBtn = app.querySelector('#run');
  const origBtnText = runBtn ? runBtn.textContent : 'Run';
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.textContent = 'Processing...';
  }

  try {
    if (t.kind === 'x') {
      const r = await xRun(t.name, val, callApi);
      if (r && r.html) app.querySelector('#output').innerHTML = `<div class="card-ui">${r.html}</div>`;
      else showText(String(r));
      return;
    }
    if (t.kind === 'scorer') {
      const kw = val('kw').trim().toLowerCase();
      const title = val('title').trim();
      const desc = val('desc').trim();
      const content = val('input').trim();
      if (!kw) throw Error('Enter a Target Focus Keyword.');
      if (!content) throw Error('Paste Article Content to analyze.');

      const words = content.split(/\s+/).filter(Boolean);
      const wordCount = words.length;
      const kwRegex = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const kwMatches = fallback(content.match(kwRegex), []).length;
      const density = wordCount ? (kwMatches / wordCount) * 100 : 0;
      const first100 = words.slice(0, 100).join(' ').toLowerCase();
      const headings = fallback(content.match(/^#{1,3}\s+.+/gm), []);

      let score = 0;
      const rows = [];

      if (wordCount >= 600) {
        score += 25;
        rows.push(['Word Count', 'ok', `${wordCount} words (Strong depth)`]);
      } else if (wordCount >= 300) {
        score += 15;
        rows.push(['Word Count', 'warn', `${wordCount} words (Aim for 600+ words)`]);
      } else {
        score += 5;
        rows.push(['Word Count', 'bad', `${wordCount} words (Too short — aim for 600+)`]);
      }

      if (density >= 0.5 && density <= 2.5) {
        score += 25;
        rows.push(['Keyword Density', 'ok', `${density.toFixed(2)}% (${kwMatches} mentions — Optimal)`]);
      } else if (density > 2.5) {
        score += 10;
        rows.push(['Keyword Density', 'warn', `${density.toFixed(2)}% (Over-optimized — keep under 2.5%)`]);
      } else {
        score += 5;
        rows.push(['Keyword Density', 'bad', `${density.toFixed(2)}% (Too low — aim for 0.5%–2.5%)`]);
      }

      if (first100.includes(kw)) {
        score += 15;
        rows.push(['Intro Placement', 'ok', 'Focus keyword appears in first 100 words']);
      } else {
        rows.push(['Intro Placement', 'bad', 'Missing focus keyword in first 100 words']);
      }

      if (title && title.toLowerCase().includes(kw) && title.length <= 65) {
        score += 15;
        rows.push(['SEO Title', 'ok', `Contains keyword (${title.length}/65 chars)`]);
      } else {
        rows.push(['SEO Title', 'warn', 'Include focus keyword in a title under 65 chars']);
      }

      if (desc && desc.toLowerCase().includes(kw) && desc.length >= 110 && desc.length <= 165) {
        score += 10;
        rows.push(['Meta Description', 'ok', `Contains keyword (${desc.length}/160 chars)`]);
      } else {
        rows.push(['Meta Description', 'warn', 'Add a 120–160 char meta description containing the keyword']);
      }

      if (headings.length >= 2) {
        score += 10;
        rows.push(['Headings', 'ok', `${headings.length} headings found`]);
      } else {
        rows.push(['Headings', 'bad', 'Add at least 2 subheadings (# / ##)']);
      }

      const color = score >= 80 ? 'var(--ok)' : score >= 50 ? 'var(--warn)' : 'var(--bad)';
      app.querySelector('#output').innerHTML = `
        <div class="card-ui">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <strong>SEO Optimization Score</strong>
            <span style="font-size:1.6rem;font-weight:800;color:${color};">${score} / 100</span>
          </div>
          <div class="score-bar"><div class="score-fill" style="width:${score}%;background:${color};"></div></div>
          <table class="kv-table">
            ${rows
              .map(
                ([label, status, msg]) =>
                  `<tr><td>${esc(label)}</td><td><span class="badge ${status}">${status.toUpperCase()}</span> &nbsp; ${esc(msg)}</td></tr>`
              )
              .join('')}
          </table>
        </div>`;
      return;
    }

    if (t.kind === 'yt_thumb') {
      const id = extractYtId(val('url'));
      if (!id) throw Error('Enter a valid YouTube URL or 11-character Video ID.');
      const sizes = [
        { label: 'Max Resolution HD (1280×720)', file: `${id}-maxres-1280x720.jpg`, url: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` },
        { label: 'Standard Definition (640×480)', file: `${id}-sd-640x480.jpg`, url: `https://i.ytimg.com/vi/${id}/sddefault.jpg` },
        { label: 'High Quality (480×360)', file: `${id}-hq-480x360.jpg`, url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` },
        { label: 'Medium Quality (320×180)', file: `${id}-mq-320x180.jpg`, url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` },
      ];
      const outEl = app.querySelector('#output');
      outEl.innerHTML = `
        <div class="card-ui">
          <p style="margin-top:0;"><strong>Video ID:</strong> ${esc(id)}</p>
          <img src="${sizes[0].url}" id="thumb-main" alt="YouTube Thumbnail" style="max-width:100%;border-radius:10px;margin:10px 0;border:1px solid var(--border);" />
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:12px;">
            ${sizes
              .map(
                (s) =>
                  `<button type="button" class="btn secondary" style="margin-top:0;" data-dl-url="${s.url}" data-dl-name="${s.file}">⬇ ${esc(s.label)}</button>`
              )
              .join('')}
          </div>
        </div>`;
      const mainImg = outEl.querySelector('#thumb-main');
      mainImg.onerror = () => {
        mainImg.onerror = null;
        mainImg.src = sizes[2].url;
      };
      mainImg.onload = () => {
        if (mainImg.naturalWidth <= 120) mainImg.src = sizes[2].url;
      };
      attachDirectDownloads(outEl, id);
      return;
    }

    if (t.kind === 'yt_check') {
      const boxes = [...app.querySelectorAll('.chk')];
      const checked = boxes.filter((b) => b.checked).length;
      const pct = Math.round((checked / boxes.length) * 100);
      showText(`Thumbnail Readiness Score: ${pct}% (${checked} of ${boxes.length} checks passed)\n\n${
        pct === 100
          ? 'Ready to publish! Your thumbnail follows high-CTR visual best practices.'
          : 'Review unchecked items before uploading to maximize click-through rate.'
      }`);
      return;
    }

    if (t.kind === 'yt_inspect') {
      const url = val('url');
      if (!url.trim()) throw Error('Enter a YouTube Video URL or ID.');
      const d = await callApi('/api/yt-inspect?url=' + encodeURIComponent(url));

      const outEl = app.querySelector('#output');

      if (k === 'YouTube Monetization Checker') {
        const mon = d.monetizationEstimate;
        outEl.innerHTML = `
          <div class="card-ui">
            <table class="kv-table">
              <tr><td>Video Title</td><td>${esc(fallback(d.title, 'Unknown'))}</td></tr>
              <tr><td>Channel</td><td>${esc(fallback(d.author, 'Unknown'))}</td></tr>
              <tr><td>Category</td><td>${esc(fallback(d.category, 'N/A'))}</td></tr>
              <tr><td>Views</td><td>${d.viewCount ? d.viewCount.toLocaleString() : 'N/A'}</td></tr>
              <tr><td>Monetization Status</td><td><span class="badge ${
                mon.likelyMonetized ? 'ok' : 'warn'
              }">${mon.likelyMonetized ? 'LIKELY MONETIZED (ADS DETECTED)' : 'NO PUBLIC AD SIGNALS DETECTED'}</span></td></tr>
              <tr><td>Ad Placements</td><td>${mon.adPlacementsDetected ? 'Yes' : 'No'}</td></tr>
              <tr><td>Note</td><td class="muted">${esc(mon.note)}</td></tr>
            </table>
          </div>`;
        return;
      }

      if (k === 'YouTube Stream & Format Analyzer') {
        const specs = Array.isArray(d.streamSpecs) ? d.streamSpecs : [];
        const videoSpecs = specs.filter((s) => s.type !== 'Audio');
        const audioSpecs = specs.filter((s) => s.type === 'Audio');

        const renderRows = (list) =>
          list.length
            ? list
                .map(
                  (s) =>
                    `<tr>
                      <td><span class="badge ok">${esc(s.quality)}</span>${s.fps ? ' · <strong>' + s.fps + ' FPS</strong>' : ''}</td>
                      <td>${esc(s.type)}</td>
                      <td><code>${esc(s.container)}</code></td>
                      <td><code>${esc(s.codecs)}</code></td>
                      <td>${s.bitrateKbps ? s.bitrateKbps + ' kbps' : 'N/A'}</td>
                      <td>${esc(s.approxSize)}</td>
                    </tr>`
                )
                .join('')
            : '<tr><td colspan="6" class="muted">No stream metadata exposed for this video.</td></tr>';

        outEl.innerHTML = `
          <div class="card-ui">
            <h3 style="margin-top:0;">${esc(fallback(d.title, 'Video Stream Specifications'))}</h3>
            <p class="muted">Available Video &amp; Audio Stream Profiles (Metadata Inspection Only)</p>

            <h4 style="margin:18px 0 8px;">Video Streams (${videoSpecs.length})</h4>
            <div style="overflow-x:auto;">
              <table class="kv-table">
                <tr>
                  <td><strong>Resolution / FPS</strong></td>
                  <td><strong>Stream Type</strong></td>
                  <td><strong>Format</strong></td>
                  <td><strong>Codec</strong></td>
                  <td><strong>Bitrate</strong></td>
                  <td><strong>Est. Size</strong></td>
                </tr>
                ${renderRows(videoSpecs)}
              </table>
            </div>

            <h4 style="margin:22px 0 8px;">Audio Streams (${audioSpecs.length})</h4>
            <div style="overflow-x:auto;">
              <table class="kv-table">
                <tr>
                  <td><strong>Audio Tier</strong></td>
                  <td><strong>Stream Type</strong></td>
                  <td><strong>Format</strong></td>
                  <td><strong>Codec</strong></td>
                  <td><strong>Bitrate</strong></td>
                  <td><strong>Est. Size</strong></td>
                </tr>
                ${renderRows(audioSpecs)}
              </table>
            </div>
          </div>`;
        return;
      }

      const tagsList = Array.isArray(d.keywords) ? d.keywords : [];
      const tagsCommaText = tagsList.join(', ');
      const tagsHashText = tagsList.map((tag) => '#' + tag.replace(/\s+/g, '')).join(' ');
      const tagsHtml = tagsList.length
        ? tagsList.map((tag) => `<span class="tag" style="margin:2px 4px 2px 0;display:inline-block;">${esc(tag)}</span>`).join('')
        : '<span class="muted">No custom tags set on this video</span>';

      const descText = fallback(d.description, '');
      const familyText = d.isFamilySafe === true ? 'Yes (Family Safe)' : d.isFamilySafe === false ? 'Age-Restricted / No' : 'N/A';

      outEl.innerHTML = `
        <div class="card-ui">
          <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid var(--border);">
            <img src="${d.thumbnails.hq_480x360}" alt="Thumbnail" style="width:190px;border-radius:10px;border:1px solid var(--border);" />
            <div style="flex:1;min-width:240px;">
              <div class="eyebrow" style="margin-bottom:4px;">${esc(fallback(d.category, 'VIDEO METADATA'))}${
                d.duration ? ' · ' + esc(d.duration) : ''
              }</div>
              <h3 style="margin:0 0 8px;font-size:1.12rem;">${esc(fallback(d.title, 'Untitled Video'))}</h3>
              <div class="muted">
                <strong>${esc(fallback(d.author, 'Unknown Channel'))}</strong> · ${
                  d.viewCount ? d.viewCount.toLocaleString() + ' views' : 'Views hidden'
                }${d.publishDate ? ' · Published ' + esc(d.publishDate) : ''}
              </div>
              <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn secondary" style="margin-top:0;padding:7px 13px;font-size:0.82rem;" data-copy-key="title">📋 Copy Title</button>
                <button type="button" class="btn secondary" style="margin-top:0;padding:7px 13px;font-size:0.82rem;" data-copy-key="desc">📋 Copy Description</button>
                <button type="button" class="btn secondary" style="margin-top:0;padding:7px 13px;font-size:0.82rem;" data-copy-key="tagsComma">📋 Copy All Tags (${tagsList.length})</button>
                <button type="button" class="btn secondary" style="margin-top:0;padding:7px 13px;font-size:0.82rem;" data-dl-url="${d.thumbnails.maxres_1280x720}" data-dl-name="${d.videoId}-hd.jpg">⬇ HD Thumbnail</button>
              </div>
            </div>
          </div>

          <table class="kv-table">
            <tr>
              <td>Video Title<br><button type="button" class="btn secondary" style="margin-top:6px;padding:4px 10px;font-size:0.75rem;" data-copy-key="title">📋 Copy Title</button></td>
              <td><strong>${esc(fallback(d.title, 'N/A'))}</strong></td>
            </tr>
            <tr>
              <td>Category</td>
              <td><span class="badge ok">${esc(fallback(d.category, 'N/A'))}</span></td>
            </tr>
            <tr>
              <td>Duration</td>
              <td>${esc(fallback(d.duration, 'N/A'))}</td>
            </tr>
            <tr>
              <td>Publish Date</td>
              <td>${esc(fallback(d.publishDate, 'N/A'))}</td>
            </tr>
            <tr>
              <td>Family Safe</td>
              <td>${esc(familyText)}</td>
            </tr>
            <tr>
              <td>Video ID</td>
              <td><code>${esc(d.videoId)}</code> &nbsp;<button type="button" class="btn secondary" style="margin-top:0;padding:3px 9px;font-size:0.75rem;" data-copy-key="videoId">Copy</button></td>
            </tr>
            <tr>
              <td>Channel ID</td>
              <td><code>${esc(fallback(d.channelId, 'N/A'))}</code> &nbsp;<button type="button" class="btn secondary" style="margin-top:0;padding:3px 9px;font-size:0.75rem;" data-copy-key="channelId">Copy</button></td>
            </tr>
            <tr>
              <td>Ad Signals</td>
              <td><span class="badge ${
                d.monetizationEstimate.likelyMonetized ? 'ok' : 'warn'
              }">${d.monetizationEstimate.likelyMonetized ? 'Ads Detected' : 'No Ads Detected'}</span></td>
            </tr>
            <tr>
              <td>All Tags (${tagsList.length})<br>
                <button type="button" class="btn secondary" style="margin-top:6px;padding:4px 10px;font-size:0.75rem;" data-copy-key="tagsComma">📋 Copy All Tags</button>
                <button type="button" class="btn secondary" style="margin-top:6px;padding:4px 10px;font-size:0.75rem;" data-copy-key="tagsHash"># Copy Hashtags</button>
              </td>
              <td>${tagsHtml}</td>
            </tr>
            <tr>
              <td>Full Description<br>
                <button type="button" class="btn secondary" style="margin-top:6px;padding:4px 10px;font-size:0.75rem;" data-copy-key="desc">📋 Copy Description</button>
              </td>
              <td><div style="white-space:pre-wrap;max-height:260px;overflow-y:auto;background:var(--panel);padding:12px;border-radius:8px;border:1px solid var(--border);font-size:0.84rem;line-height:1.55;">${esc(
                fallback(descText, 'No description found on this video.')
              )}</div></td>
            </tr>
          </table>
        </div>`;

      wireCopyButtons(outEl, {
        title: fallback(d.title, ''),
        desc: descText,
        tagsComma: tagsCommaText,
        tagsHash: tagsHashText,
        videoId: d.videoId,
        channelId: fallback(d.channelId, ''),
      });
      attachDirectDownloads(outEl, d.videoId);
      return;
    }

    if (t.kind === 'web') {
      const url = val('url');
      if (!url.trim()) throw Error('Enter a website URL.');
      const d = await callApi('/api/audit?url=' + encodeURIComponent(url));

      const outEl = app.querySelector('#output');
      if (k === 'Live Website SEO Audit') {
        outEl.innerHTML = `
          <div class="card-ui">
            <table class="kv-table">
              <tr><td>Final URL</td><td>${esc(d.finalUrl)} <span class="badge ${d.ok ? 'ok' : 'bad'}">HTTP ${d.httpStatus}</span></td></tr>
              <tr><td>Title Tag (${d.titleLength} chars)</td><td>${esc(fallback(d.title, 'Missing'))}</td></tr>
              <tr><td>Meta Description (${d.descriptionLength} chars)</td><td>${esc(fallback(d.metaDescription, 'Missing'))}</td></tr>
              <tr><td>Canonical URL</td><td>${esc(fallback(d.canonical, 'Not specified'))}</td></tr>
              <tr><td>Robots Meta</td><td>${esc(fallback(d.robotsMeta, 'Default (index, follow)'))}</td></tr>
              <tr><td>Headings</td><td>H1 count: ${d.h1Count} · H2 count: ${d.h2Count}</td></tr>
              <tr><td>Images &amp; Alt Text</td><td>${d.images} total images · ${d.imagesMissingAlt} missing alt attribute</td></tr>
              <tr><td>Page Size</td><td>${(d.contentLengthBytes / 1024).toFixed(1)} KB HTML · ${d.totalLinks} links</td></tr>
            </table>
          </div>`;
        return;
      }
      if (k === 'HTTP Header Inspector') {
        const headerRows = Object.entries(fallback(d.headers, {}))
          .map(([hk, hv]) => `<tr><td>${esc(hk)}</td><td><code>${esc(hv)}</code></td></tr>`)
          .join('');
        outEl.innerHTML = `
          <div class="card-ui">
            <div style="margin-bottom:12px;">
              <strong>${esc(d.finalUrl)}</strong> &nbsp;
              <span class="badge ${d.ok ? 'ok' : 'bad'}">HTTP ${d.httpStatus}</span>
            </div>
            <table class="kv-table">${headerRows}</table>
          </div>`;
        return;
      }
      if (k === 'Redirect Checker') {
        outEl.innerHTML = `
          <div class="card-ui">
            <table class="kv-table">
              <tr><td>Requested URL</td><td>${esc(d.checkedUrl)}</td></tr>
              <tr><td>Final Destination</td><td>${esc(d.finalUrl)}</td></tr>
              <tr><td>Redirect Chain</td><td>${
                (d.redirectChain || []).length
                  ? d.redirectChain.map((h) => esc(h.status + ' → ' + h.url)).join('<br>')
                  : 'None'
              }</td></tr>
              <tr><td>Redirect Status</td><td><span class="badge ${d.redirected ? 'warn' : 'ok'}">${
                d.redirected ? 'REDIRECTED' : 'DIRECT (NO REDIRECT)'
              }</span></td></tr>
              <tr><td>HTTP Status</td><td><span class="badge ${d.ok ? 'ok' : 'bad'}">HTTP ${d.httpStatus}</span></td></tr>
            </table>
          </div>`;
        return;
      }
      if (k === 'Canonical URL Checker') {
        const matchesFinal = (() => {
          try {
            return new URL(d.canonical, d.finalUrl).href.replace(/\/$/, '') === d.finalUrl.replace(/\/$/, '');
          } catch {
            return false;
          }
        })();
        outEl.innerHTML = `
          <div class="card-ui">
            <table class="kv-table">
              <tr><td>Page URL</td><td>${esc(d.finalUrl)}</td></tr>
              <tr><td>Canonical Tag</td><td>${
                d.canonical
                  ? `<code>${esc(d.canonical)}</code> &nbsp;<span class="badge ${matchesFinal ? 'ok' : 'warn'}">${
                      matchesFinal ? 'Self-Referencing' : 'Points Elsewhere'
                    }</span>`
                  : '<span class="badge bad">Missing Canonical Tag</span>'
              }</td></tr>
              <tr><td>Robots Directive</td><td>${esc(fallback(d.robotsMeta, 'Default (index, follow)'))}</td></tr>
            </table>
          </div>`;
        return;
      }
    }

    if (t.kind === 'meta') {
      if (k === 'Robots.txt Generator') {
        const lines = val('paths')
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => 'Disallow: ' + x);
        const sm = val('sitemap').trim();
        showText(`User-agent: ${fallback(val('agent').trim(), '*')}\n${lines.join('\n')}${sm ? '\nSitemap: ' + sm : ''}\n`);
        return;
      }
      if (k === 'XML Sitemap Generator') {
        const urls = val('input')
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean);
        if (!urls.length) throw Error('Enter at least one URL.');
        urls.forEach((x) => {
          if (!/^https?:\/\//i.test(x)) throw Error('Every URL must start with http:// or https://');
        });
        const today = new Date().toISOString().slice(0, 10);
        showText(
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            urls
              .map(
                (u) =>
                  `  <url>\n    <loc>${u.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
              )
              .join('\n') +
            '\n</urlset>'
        );
        return;
      }
      if (k === 'Schema JSON-LD Builder') {
        const type = val('type');
        const name = val('name').trim();
        const url = val('url').trim();
        const desc = val('desc').trim();
        if (!name) throw Error('Name / Headline is required.');
        if (!url) throw Error('URL is required.');
        const obj =
          type === 'Organization'
            ? { '@context': 'https://schema.org', '@type': 'Organization', name, url, description: desc }
            : { '@context': 'https://schema.org', '@type': 'Article', headline: name, url, description: desc };
        showText(`<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`);
        return;
      }

      const title = fallback(val('title').trim(), 'Example Page Title — Brand Name');
      const desc = fallback(
        val('desc').trim(),
        'This is how your meta description will appear in Google search results. Keep it compelling and between 120–160 characters.'
      );
      const url = fallback(val('url').trim(), 'https://example.com/page');
      app.querySelector('#output').innerHTML = `
        <div class="card-ui">
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="badge ${title.length <= 60 ? 'ok' : 'warn'}">Title: ${title.length} / 60 chars</span>
            <span class="badge ${desc.length <= 160 ? 'ok' : 'warn'}">Description: ${desc.length} / 160 chars</span>
          </div>
          <div class="serp-box">
            <div class="serp-url">${esc(url)}</div>
            <h3 class="serp-title">${esc(title.slice(0, 65))}${title.length > 65 ? '...' : ''}</h3>
            <p class="serp-desc">${esc(desc.slice(0, 165))}${desc.length > 165 ? '...' : ''}</p>
          </div>
        </div>`;
      return;
    }

    if (t.kind === 'text') {
      const s = val('input');
      const words = s.trim() ? s.trim().split(/\s+/).length : 0;
      const chars = s.length;
      const sent = fallback(s.match(/[.!?]+(?=\s|$)/g), []).length;
      const paras = s.trim() ? s.trim().split(/\n\s*\n/).length : 0;

      if (k === 'Word Counter') {
        showText(
          `Words: ${words}\nCharacters (with spaces): ${chars}\nCharacters (no spaces): ${
            s.replace(/\s/g, '').length
          }\nSentences: ${sent}\nParagraphs: ${paras}`
        );
      } else if (k === 'Character Counter') {
        showText(
          `Characters (with spaces): ${chars}\nCharacters (without spaces): ${s.replace(/\s/g, '').length}`
        );
      } else if (k === 'Reading Time Calculator') {
        showText(
          `Word Count: ${words}\nReading Time (200 wpm): ${(words / 200).toFixed(1)} min\nSpeaking Time (130 wpm): ${(
            words / 130
          ).toFixed(1)} min`
        );
      } else if (k === 'Keyword Density Checker') {
        const tokens = fallback(s.toLowerCase().match(/[\p{L}\p{N}]+/gu), []);
        const freq = {};
        tokens.forEach((w) => (freq[w] = fallback(freq[w], 0) + 1));
        showText(
          fallback(
            Object.entries(freq)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 25)
              .map(([w, n]) => `${w}: ${n} (${((100 * n) / fallback(tokens.length, 1)).toFixed(2)}%)`)
              .join('\n'),
            'Enter text above to calculate keyword density.'
          )
        );
      } else if (k === 'Case Converter') {
        const m = val('mode');
        const converted =
          m === 'upper'
            ? s.toUpperCase()
            : m === 'lower'
            ? s.toLowerCase()
            : m === 'title'
            ? s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (x, sp, c) => sp + c.toUpperCase())
            : s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
        showText(converted);
      } else if (k === 'Remove Duplicate Lines') {
        const seen = new Set();
        const unique = s
          .split(/\r?\n/)
          .filter((x) => {
            const trimmed = x.trim();
            if (seen.has(trimmed)) return false;
            seen.add(trimmed);
            return true;
          })
          .join('\n');
        showText(unique);
      } else if (k === 'Text to Slug') {
        showText(
          s
            .normalize('NFKD')
            .toLowerCase()
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        );
      }
      return;
    }

    if (t.kind === 'codec') {
      const s = val('input');
      const dec = val('mode') === 'dec';
      if (k === 'URL Encoder / Decoder') {
        showText(dec ? decodeURIComponent(s) : encodeURIComponent(s));
      } else if (k === 'Base64 Encoder / Decoder') {
        showText(dec ? decodeURIComponent(escape(atob(s))) : btoa(unescape(encodeURIComponent(s))));
      } else if (k === 'HTML Entity Encoder') {
        if (dec) {
          const el = document.createElement('textarea');
          el.innerHTML = s;
          showText(el.value);
        } else {
          showText(
            s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
          );
        }
      }
      return;
    }

    if (t.kind === 'util') {
      const s = val('input').trim();
      if (k === 'URL Validator') {
        try {
          const u = new URL(s);
          showText(`✔ Valid URL Syntax\nProtocol: ${u.protocol}\nHost: ${u.host}\nPathname: ${u.pathname}`);
        } catch {
          showText('✘ Invalid URL syntax. Include https:// or http://');
        }
      } else if (k === 'Email Validator') {
        showText(
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
            ? '✔ Valid email address syntax.'
            : '✘ Invalid email address syntax.'
        );
      } else if (k === 'JSON Formatter') {
        showText(JSON.stringify(JSON.parse(s), null, 2));
      }
      return;
    }

    if (k === 'YouTube Tags Formatter') {
      const tags = [
        ...new Set(
          val('input')
            .split(/[\n,]+/)
            .map((x) => x.trim().replace(/^#/, ''))
            .filter(Boolean)
        ),
      ].join(', ');
      showText(tags);
      return;
    }

    if (k === 'Hashtag Generator') {
      const s = val('topic').trim();
      if (!s) throw Error('Enter a topic first.');
      const words = s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
      const tags = [
        ...new Set(
          [s.replace(/[^\p{L}\p{N}]/gu, ''), ...words, words.join(''), ...words.map((w) => w + 'tips')].filter(Boolean)
        ),
      ]
        .map((x) => '#' + x)
        .join(' ');
      showText(tags);
      return;
    }

    if (k === 'YouTube Description Builder') {
      const topic = val('topic').trim();
      if (!topic) throw Error('Enter a video topic first.');
      const detail = val('input').trim();
      const aud = val('audience').trim();
      showText(
        `${topic}\n\n${fallback(
          detail,
          'In this video, we break down everything you need to know about ' + topic + '.'
        )}\n\n⏱️ TIMESTAMPS\n00:00 Introduction\n01:30 Core Concepts\n04:45 Step-by-Step Walkthrough\n08:00 Final Tips\n\n📌 RESOURCES & LINKS\n• Website: https://example.com\n\n${
          aud ? '🎯 Target Audience: ' + aud + '\n\n' : ''
        }#${topic.replace(/[^\p{L}\p{N}]/gu, '')} #SEO #Tutorial`
      );
      return;
    }

    const topic = val('topic').trim();
    const aud = val('audience').trim();
    const detail = val('input').trim();
    if (!topic) throw Error('Enter a Topic / Primary Keyword first.');

    try {
      const prompt = `Create a structured, high-quality ${k} output for "${topic}". Audience: ${fallback(
        aud,
        'general'
      )}. Context: ${detail}`;
      const r = await fetch(API_BASE + '/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const d = await r.json();
      if (!r.ok) throw Error('Use template fallback');
      showText(d.result);
    } catch {
      showText(buildSmartFallback(k, topic, aud, detail));
    }
  } catch (e) {
    showText('ERROR: ' + e.message);
  } finally {
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.textContent = origBtnText;
    }
  }
}

home();
