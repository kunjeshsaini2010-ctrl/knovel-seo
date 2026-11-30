export const baseGroups = [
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

export const slug = (n) => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
