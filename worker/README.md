# Recipe API (Cloudflare Worker)

Serves `POST /api/draft-drink` for the hosted site, so photo scanning works on GitHub Pages.
The Anthropic key is a Worker secret and never reaches the browser. Local `npm run dev` does
not need this: the Vite dev server answers the same route itself.

Guards against abuse: only origins in `ALLOWED_ORIGINS` (wrangler.jsonc) get an answer,
each IP gets 5 scans a minute, and everyone together gets 30 a minute. Bodies are capped at 12 MB.

## Deploy

1. `npx wrangler login`
2. `npx wrangler secret put ANTHROPIC_API_KEY -c worker/wrangler.jsonc`
3. `npm run worker:deploy` and note the URL it prints, such as `https://cocktail-explorer-api.<account>.workers.dev`.
4. In the GitHub repo, Settings > Secrets and variables > Actions > Variables, add `SCAN_API_URL` with that URL.
5. Re-run the "Deploy to GitHub Pages" workflow (or push to `main`) so the site is rebuilt to call the Worker.
6. Set a monthly spend limit in the Anthropic Console. The rate limits slow abuse; the spend limit caps the bill.

The Workers free plan (100,000 requests a day) is plenty; the real cost is the Claude call per scan.

## Run locally

Put `ANTHROPIC_API_KEY="..."` in `worker/.dev.vars` (git-ignored), then:

```sh
npm run worker:dev                                   # Worker on http://localhost:8787
VITE_API_URL=http://localhost:8787 npm run dev       # app calling it
```

After changing `wrangler.jsonc`, run `npm run worker:types` to refresh `worker-configuration.d.ts`.
