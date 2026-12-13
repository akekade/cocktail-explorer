import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { DraftSchema, type DraftRequest, type DraftResponse } from '../src/lib/draftSchema';
import { INGREDIENTS } from '../src/data/ingredients';
import { CATEGORIES, GARNISH_TYPES, GLASS_NAMES, ICE_NAMES, METHODS } from '../src/data/drinks';

/**
 * Runtime-neutral core of POST /api/draft-drink, shared by the Vite dev server (Node)
 * and the Cloudflare Worker. Takes the parsed request body, returns a status and JSON body.
 */

export const MAX_BODY_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export interface DraftResult {
  status: number;
  body: DraftResponse;
}

/** The slice of the Anthropic client this module uses, so tests can pass a stub. */
export type DraftClient = Pick<Anthropic, 'messages'>;

// The fastest model: scans should feel quick. Haiku has no server-side refusal fallback,
// so a refusal is reported to the user as-is.
const MODEL = 'claude-haiku-5-5';

// Built once: identical on every request, so it caches well.
const SYSTEM_PROMPT = `You help a home bartender add drinks to their personal cocktail app.
You will get either a photo (of a cocktail, or of a bar or restaurant menu) or the name of a well-known drink.
Produce one complete, makeable recipe that matches the app's schema.

Photo of a drink: identify it from its color, glass, garnish and any visible text. If it looks like a known classic, use the classic spec. Otherwise reconstruct a plausible recipe and say so in notes.
Photo of a menu: if it lists several drinks, pick the one that is most prominent or that the user's note names, and mention the others in notes. Menus usually list ingredients without amounts; estimate balanced amounts and say they are estimates.
Drink name only: give the standard, widely accepted recipe.

Rules:
- Amounts in US units ("2 oz", "¾ oz", "2 dashes", "top (~2 oz)").
- For each ingredient set catalogId to the exact id from the catalog below when it is the same thing (aliases count, e.g. Cointreau -> triple-sec). Use null for anything else, such as a specific liqueur or house syrup not in the catalog.
- Steps: short imperative sentences, 3 to 6 of them.
- visual.layers go bottom to top. Most drinks are one layer; use several only when the drink is visibly layered. Colors are realistic hex colors for the liquid. Every ingredientNames entry must exactly match an ingredient name you listed.
- visual.fill is how full the glass looks, usually 0.6 to 0.9. bubbles is true for carbonated drinks.
- garnish uses the closest garnish type; put the real description in name.
- origin is the drink's home country (ISO alpha-2) and, for the US, the state's postal code. Use null for a restaurant's original creation.
- confidence: high when you recognize the drink clearly, low when you are guessing.
- If the image is not a drink or menu at all, still return the closest sensible recipe, with confidence low and an explanation in notes.

Categories: ${CATEGORIES.join(', ')}
Methods: ${METHODS.join(', ')}
Glasses: ${Object.entries(GLASS_NAMES).map(([id, n]) => `${id} (${n})`).join('; ')}
Ice: ${Object.entries(ICE_NAMES).map(([id, n]) => `${id} (${n})`).join('; ')}
Garnish types: ${GARNISH_TYPES.join(', ')}

Ingredient catalog (id: name [aliases]):
${INGREDIENTS.map((i) => `${i.id}: ${i.name}${i.aliases?.length ? ` [${i.aliases.join(', ')}]` : ''}`).join('\n')}`;

export const NO_API_KEY: DraftResult = {
  status: 503,
  body: { error: 'no-api-key', message: 'The recipe server has no Anthropic API key set up. Fill the recipe in by hand for now.' },
};

export const TOO_LARGE: DraftResult = { status: 413, body: { error: 'too-large', message: 'That image is too large. Try a smaller photo.' } };

/** Parses a raw request body. Returns the error response when it is too large or not JSON. */
export function parseBody(text: string): { ok: true; value: unknown } | { ok: false; result: DraftResult } {
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) return { ok: false, result: TOO_LARGE };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, result: { status: 400, body: { error: 'bad-json', message: 'The request was not valid JSON.' } } };
  }
}

export async function draftDrink(raw: unknown, client: DraftClient): Promise<DraftResult> {
  const body = (raw && typeof raw === 'object' ? raw : {}) as DraftRequest;
  const image = body.image;
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const restaurant = typeof body.restaurant === 'string' ? body.restaurant.trim().slice(0, 120) : '';
  if (image && (!IMAGE_TYPES.has(image.mediaType) || typeof image.data !== 'string')) {
    return { status: 400, body: { error: 'bad-image', message: 'Unsupported image type. Use JPEG, PNG, WebP or GIF.' } };
  }
  if (!image && !name) {
    return { status: 400, body: { error: 'empty', message: 'Send a photo or a drink name.' } };
  }

  const userText = image
    ? `Here is a photo${restaurant ? ` from ${restaurant}` : ''}.${name ? ` The user says it is: "${name}".` : ''} Draft the recipe.`
    : `Draft the standard recipe for: "${name}".`;

  const content: Anthropic.ContentBlockParam[] = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.data } });
  content.push({ type: 'text', text: userText });

  try {
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'medium', format: zodOutputFormat(DraftSchema) },
      messages: [{ role: 'user', content }],
    });

    if (response.stop_reason === 'refusal') {
      return { status: 422, body: { error: 'refused', message: "Claude couldn't help with that image. Try another photo or fill the recipe in by hand." } };
    }
    if (response.stop_reason === 'max_tokens' || !response.parsed_output) {
      return { status: 502, body: { error: 'unparsed', message: "Claude's answer came back incomplete. Please try again." } };
    }
    return { status: 200, body: { draft: response.parsed_output } };
  } catch (e) {
    const noCredentials = e instanceof Error && !(e instanceof Anthropic.APIError) && /resolve authentication method/i.test(e.message);
    if (noCredentials || e instanceof Anthropic.AuthenticationError) return NO_API_KEY;
    if (e instanceof Anthropic.RateLimitError) {
      return { status: 429, body: { error: 'rate-limited', message: 'Too many requests right now. Wait a moment and try again.' } };
    }
    if (e instanceof Anthropic.BadRequestError) {
      console.error('[draft-drink] bad request:', e.message);
      return { status: 400, body: { error: 'bad-request', message: "Claude couldn't read that image. Try a JPEG or PNG photo." } };
    }
    if (e instanceof Anthropic.APIConnectionError) {
      return { status: 502, body: { error: 'network', message: "Couldn't reach the Anthropic API. Check your connection." } };
    }
    console.error('[draft-drink] failed:', e);
    return { status: 500, body: { error: 'server', message: 'Something went wrong drafting the recipe.' } };
  }
}
