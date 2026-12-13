import { describe, expect, it, vi } from 'vitest';
import type { DraftClient } from '../server/draftDrink';
import { handleRequest } from './index';

const SITE = 'https://akekade.github.io';
const URL_ = 'https://api.example.workers.dev/api/draft-drink';
const DRAFT = { name: 'Negroni' };

function limiter(success = true) {
  return { limit: vi.fn(async () => ({ success })) };
}

function makeEnv(overrides: Partial<Record<keyof Env, unknown>> = {}): Env {
  return {
    ALLOWED_ORIGINS: `${SITE},http://localhost:5173`,
    ANTHROPIC_API_KEY: 'test-key',
    PER_IP_LIMITER: limiter(),
    GLOBAL_LIMITER: limiter(),
    ...overrides,
  } as Env;
}

function stubClient(result: unknown = { stop_reason: 'end_turn', parsed_output: DRAFT }) {
  const parse = vi.fn(async () => result);
  return { client: { messages: { parse } } as unknown as DraftClient, parse };
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request(URL_, {
    method: 'POST',
    headers: { Origin: SITE, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('draft-drink worker', () => {
  it('drafts a recipe for an allowed origin and returns CORS headers', async () => {
    const { client, parse } = stubClient();
    const makeClient = vi.fn(() => client);
    const res = await handleRequest(post({ name: 'Negroni' }), makeEnv(), makeClient);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ draft: DRAFT });
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(makeClient).toHaveBeenCalledWith('test-key');
    expect(parse).toHaveBeenCalledOnce();
    expect(parse.mock.calls[0]).toMatchObject([{ model: 'claude-haiku-5-5' }]);
  });

  it('answers the CORS preflight without touching the rate limits', async () => {
    const env = makeEnv();
    const res = await handleRequest(new Request(URL_, { method: 'OPTIONS', headers: { Origin: SITE } }), env, () => stubClient().client);

    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
    expect(env.PER_IP_LIMITER.limit).not.toHaveBeenCalled();
  });

  it.each([['https://evil.example'], ['']])('rejects origin %j before calling Claude', async (origin) => {
    const { client, parse } = stubClient();
    const headers: Record<string, string> = origin ? { Origin: origin } : {};
    const req = new Request(URL_, { method: 'POST', headers, body: '{"name":"Negroni"}' });
    const res = await handleRequest(req, makeEnv(), () => client);

    expect(res.status).toBe(403);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(parse).not.toHaveBeenCalled();
  });

  it('returns 404 for other paths', async () => {
    const res = await handleRequest(new Request('https://api.example.workers.dev/'), makeEnv(), () => stubClient().client);
    expect(res.status).toBe(404);
  });

  it('rejects methods other than POST', async () => {
    const res = await handleRequest(new Request(URL_, { headers: { Origin: SITE } }), makeEnv(), () => stubClient().client);
    expect(res.status).toBe(405);
  });

  it('rate-limits per visitor IP', async () => {
    const { client, parse } = stubClient();
    const env = makeEnv({ PER_IP_LIMITER: limiter(false) });
    const res = await handleRequest(post({ name: 'Negroni' }), env, () => client);

    expect(res.status).toBe(429);
    expect(res.headers.get('Retry-After')).toBe('60');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(SITE);
    expect(env.PER_IP_LIMITER.limit).toHaveBeenCalledWith({ key: '203.0.113.7' });
    expect(parse).not.toHaveBeenCalled();
  });

  it('rate-limits all visitors together', async () => {
    const { client, parse } = stubClient();
    const res = await handleRequest(post({ name: 'Negroni' }), makeEnv({ GLOBAL_LIMITER: limiter(false) }), () => client);

    expect(res.status).toBe(429);
    expect(parse).not.toHaveBeenCalled();
  });

  it('rejects an oversized body from its Content-Length', async () => {
    const res = await handleRequest(post('{}', { 'Content-Length': String(50 * 1024 * 1024) }), makeEnv(), () => stubClient().client);
    expect(res.status).toBe(413);
  });

  it('rejects invalid JSON', async () => {
    const res = await handleRequest(post('{not json'), makeEnv(), () => stubClient().client);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: 'bad-json' });
  });

  it('rejects a request with neither photo nor name', async () => {
    const { client, parse } = stubClient();
    const res = await handleRequest(post({}), makeEnv(), () => client);
    expect(res.status).toBe(400);
    expect(parse).not.toHaveBeenCalled();
  });

  it('reports a missing API key instead of crashing', async () => {
    const res = await handleRequest(post({ name: 'Negroni' }), makeEnv({ ANTHROPIC_API_KEY: '' }), () => stubClient().client);
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ error: 'no-api-key' });
  });

  it('maps a refusal to a friendly error', async () => {
    const { client } = stubClient({ stop_reason: 'refusal', parsed_output: null });
    const res = await handleRequest(post({ name: 'Negroni' }), makeEnv(), () => client);
    expect(res.status).toBe(422);
  });
});
