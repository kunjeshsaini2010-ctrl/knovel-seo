# KNOVEL SEO

A starter implementation for an original multi-tool SEO platform.

## Requirements
- Node.js 20+
- (Optional AI) Ollama running locally with `qwen2.5:3b`

## Run locally
```bash
npm install
# Terminal 1: API server
npm run server
# Terminal 2: frontend
npm run dev
```
Open the Vite URL shown in the terminal. The frontend expects the API at the same origin (`/api`). For local development, configure a Vite proxy (see below).

## Vite API proxy
Create `vite.config.js`:
```js
import { defineConfig } from 'vite';
export default defineConfig({
  server: {
    proxy: { '/api': 'http://localhost:8787' }
  }
});
```

## AI
```bash
ollama pull qwen2.5:3b
ollama serve
```
The API uses `OLLAMA_HOST` and `OLLAMA_MODEL` environment variables if you want to change the defaults.

## Truthful capability notes
- Text counters, slug, case conversion, sitemap, robots.txt, schema JSON-LD, URL and JSON utilities run locally.
- Website audit fetches actual public HTML through the included backend. It is a lightweight audit, not a full Google audit.
- AI drafting requires Ollama.
- YouTube suggestions are drafts, not ranking/virality predictions.
- Keyword idea generation does not provide search-volume or difficulty metrics.
- Some directory entries are planned stubs and explicitly report that they are not implemented yet. Do not advertise every listed tool as finished.

## Production hardening still required
Before public deployment: configure a same-origin backend, rate limits, request quotas, strict DNS/IP rebinding protection, outbound fetch size/time limits, logging/monitoring, authentication if needed, privacy policy, abuse protection, tests, and a production deployment pipeline. Keep secrets on the server; never put API keys in frontend code.
