import Anthropic from '@anthropic-ai/sdk';
import { draftDrink, MAX_BODY_BYTES, NO_API_KEY, parseBody, TOO_LARGE, type DraftClient, type DraftResult } from '../server/draftDrink';

/**
 * Cloudflare Worker serving POST /api/draft-drink for the hosted site.
 * The Anthropic key lives in a Worker secret, so it never reaches the browser.
 */

const ROUTE = '/api/draft-drink';

function json({ status, body }: DraftResult, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export async function handleRequest(request: Request, env: Env, makeClient: (apiKey: string) => DraftClient): Promise<Response> {
  if (new URL(request.url).pathname !== ROUTE) {
    return json({ status: 404, body: { error: 'not-found', message: 'Not found.' } });
  }

  // Only the app's own pages may call this. A non-browser client can fake Origin,
  // so the rate limits below and the Anthropic spend limit are what bound the cost.
  const origin = request.headers.get('Origin') ?? '';
  const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);
  if (!allowed.includes(origin)) {
    return json({ status: 403, body: { error: 'forbidden-origin', message: 'This API only serves the Cocktail Explorer site.' } });
  }
  const cors = corsHeaders(origin);

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') {
    return json({ status: 405, body: { error: 'method', message: 'Use POST.' } }, { ...cors, Allow: 'POST, OPTIONS' });
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const [perIp, global] = await Promise.all([env.PER_IP_LIMITER.limit({ key: ip }), env.GLOBAL_LIMITER.limit({ key: 'all' })]);
  if (!perIp.success || !global.success) {
    return json(
      { status: 429, body: { error: 'rate-limited', message: 'Lots of scans right now. Wait a minute and try again, or fill the recipe in by hand.' } },
      { ...cors, 'Retry-After': '60' },
    );
  }

  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY_BYTES) return json(TOO_LARGE, cors);
  const parsed = parseBody(await request.text());
  if (!parsed.ok) return json(parsed.result, cors);

  if (!env.ANTHROPIC_API_KEY) {
    return json(NO_API_KEY, cors);
  }
  return json(await draftDrink(parsed.value, makeClient(env.ANTHROPIC_API_KEY)), cors);
}

export default {
  fetch: (request, env) => handleRequest(request, env, (apiKey) => new Anthropic({ apiKey })),
} satisfies ExportedHandler<Env>;
