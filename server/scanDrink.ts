import type { IncomingMessage, ServerResponse } from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { draftDrink, MAX_BODY_BYTES, NO_API_KEY, parseBody, TOO_LARGE, type DraftResult } from './draftDrink';

/**
 * POST /api/draft-drink on the Vite dev and preview servers.
 * Body: DraftRequest. The Anthropic credentials come from this process's environment.
 */

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Constructed lazily so a missing key surfaces as a request error, not a server crash.
  client ??= new Anthropic();
  return client;
}

function send(res: ServerResponse, { status, body }: DraftResult) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

async function readText(req: IncomingMessage): Promise<string | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export async function handleDraftDrink(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, { status: 405, body: { error: 'method', message: 'Use POST.' } });
  }

  const text = await readText(req);
  if (text === null) return send(res, TOO_LARGE);
  const parsed = parseBody(text);
  if (!parsed.ok) return send(res, parsed.result);

  const result = await draftDrink(parsed.value, getClient());
  if (result === NO_API_KEY) {
    return send(res, {
      status: 503,
      body: { error: 'no-api-key', message: 'No Anthropic API key is set up on the server. Start the dev server with ANTHROPIC_API_KEY set, or fill the recipe in by hand.' },
    });
  }
  return send(res, result);
}
