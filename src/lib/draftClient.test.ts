import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestDraft } from './draftClient';

const signal = new AbortController().signal;

function respond(status: number, body: string) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { status })));
}

afterEach(() => vi.unstubAllGlobals());

describe('requestDraft', () => {
  it('returns the draft from a successful response', async () => {
    respond(200, JSON.stringify({ draft: { name: 'Negroni' } }));
    await expect(requestDraft({ name: 'Negroni' }, signal)).resolves.toEqual({ name: 'Negroni' });
  });

  it("shows the server's own message for an API error", async () => {
    respond(429, JSON.stringify({ error: 'rate-limited', message: 'Lots of scans right now.' }));
    await expect(requestDraft({ name: 'Negroni' }, signal)).rejects.toThrow('Lots of scans right now.');
  });

  // GitHub Pages answers a POST with a 405 HTML page; other static hosts send 404.
  it.each([404, 405])('explains that scanning is not set up when a static host answers %i', async (status) => {
    respond(status, '<html>Not Allowed</html>');
    await expect(requestDraft({ name: 'Negroni' }, signal)).rejects.toThrow("Photo scanning isn't set up on this site yet.");
  });

  it('reports an unexpected non-JSON response', async () => {
    respond(502, '<html>Bad Gateway</html>');
    await expect(requestDraft({ name: 'Negroni' }, signal)).rejects.toThrow('unexpected response');
  });

  it('reports a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(requestDraft({ name: 'Negroni' }, signal)).rejects.toThrow("Couldn't reach the recipe server");
  });
});
