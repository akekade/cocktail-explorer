import type { IncomingMessage, ServerResponse } from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { DraftSchema, type DraftRequest, type DraftResponse } from '../src/lib/draftSchema';
import { INGREDIENTS } from '../src/data/ingredients';
import { CATEGORIES, GARNISH_TYPES, GLASS_NAMES, ICE_NAMES, METHODS } from '../src/data/drinks';

/**
 * POST /api/draft-drink
 * Body: DraftRequest. Send a photo (a drink or a menu) or just a drink name.
 * Returns a recipe draft for the user to review. The Anthropic credentials stay on this server.
 */

const MAX_BODY_BYTES = 12 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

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

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Constructed lazily so a missing key surfaces as a request error, not a server crash.
  client ??= new Anthropic();
  return client;
}

function send(res: ServerResponse, status: number, body: DraftResponse) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error('too-large');
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export async function handleDraftDrink(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'method', message: 'Use POST.' });
  }

  let body: DraftRequest;
  try {
    body = (await readJson(req)) as DraftRequest;
  } catch (e) {
    const tooLarge = e instanceof Error && e.message === 'too-large';
    return send(res, tooLarge ? 413 : 400, {
      error: tooLarge ? 'too-large' : 'bad-json',
      message: tooLarge ? 'That image is too large. Try a smaller photo.' : 'The request was not valid JSON.',
    });
  }

  const image = body.image;
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  const restaurant = typeof body.restaurant === 'string' ? body.restaurant.trim().slice(0, 120) : '';
  if (image && (!IMAGE_TYPES.has(image.mediaType) || typeof image.data !== 'string')) {
    return send(res, 400, { error: 'bad-image', message: 'Unsupported image type. Use JPEG, PNG, WebP or GIF.' });
  }
  if (!image && !name) {
    return send(res, 400, { error: 'empty', message: 'Send a photo or a drink name.' });
  }

  const userText = image
    ? `Here is a photo${restaurant ? ` from ${restaurant}` : ''}.${name ? ` The user says it is: "${name}".` : ''} Draft the recipe.`
    : `Draft the standard recipe for: "${name}".`;

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.data } });
  content.push({ type: 'text', text: userText });

  try {
    const response = await getClient().beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'medium', format: betaZodOutputFormat(DraftSchema) },
      messages: [{ role: 'user', content }],
    });

    if (response.stop_reason === 'refusal') {
      return send(res, 422, { error: 'refused', message: "Claude couldn't help with that image. Try another photo or fill the recipe in by hand." });
    }
    if (response.stop_reason === 'max_tokens' || !response.parsed_output) {
      return send(res, 502, { error: 'unparsed', message: "Claude's answer came back incomplete. Please try again." });
    }
    return send(res, 200, { draft: response.parsed_output });
  } catch (e) {
    const noCredentials = e instanceof Error && !(e instanceof Anthropic.APIError) && /resolve authentication method/i.test(e.message);
    if (noCredentials || e instanceof Anthropic.AuthenticationError) {
      return send(res, 503, {
        error: 'no-api-key',
        message: 'No Anthropic API key is set up on the server. Start the dev server with ANTHROPIC_API_KEY set, or fill the recipe in by hand.',
      });
    }
    if (e instanceof Anthropic.RateLimitError) {
      return send(res, 429, { error: 'rate-limited', message: 'Too many requests right now. Wait a moment and try again.' });
    }
    if (e instanceof Anthropic.BadRequestError) {
      console.error('[draft-drink] bad request:', e.message);
      return send(res, 400, { error: 'bad-request', message: "Claude couldn't read that image. Try a JPEG or PNG photo." });
    }
    if (e instanceof Anthropic.APIConnectionError) {
      return send(res, 502, { error: 'network', message: "Couldn't reach the Anthropic API. Check your connection." });
    }
    console.error('[draft-drink] failed:', e);
    return send(res, 500, { error: 'server', message: 'Something went wrong drafting the recipe.' });
  }
}
