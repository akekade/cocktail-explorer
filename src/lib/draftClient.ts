import type { Draft, DraftRequest, DraftResponse } from './draftSchema';

// The hosted site calls the Cloudflare Worker; in dev the Vite server answers on the same origin.
const DRAFT_URL = `${(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')}/api/draft-drink`;

// A static host with no recipe API answers 404 or 405 (GitHub Pages sends 405 for a POST) with an HTML page.
const NO_API_STATUSES = new Set([404, 405]);

/** Asks the recipe API to draft a recipe. Throws an Error whose message is ready to show the user. */
export async function requestDraft(body: DraftRequest, signal: AbortSignal): Promise<Draft> {
  let res: Response;
  try {
    res = await fetch(DRAFT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error("Couldn't reach the recipe server. Check your connection and try again, or fill the recipe in by hand.");
  }
  const data = (await res.json().catch(() => null)) as DraftResponse | null;
  if (!data) {
    throw new Error(
      NO_API_STATUSES.has(res.status)
        ? "Photo scanning isn't set up on this site yet. Fill the recipe in by hand for now."
        : 'The recipe server sent an unexpected response. Try again, or fill the recipe in by hand.',
    );
  }
  if ('error' in data) throw new Error(data.message);
  return data.draft;
}
