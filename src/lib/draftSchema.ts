import * as z from 'zod/v4';
import { CATEGORIES, GARNISH_TYPES, GLASS_TYPES, ICE_TYPES, METHODS } from '../data/drinks';

/**
 * What Claude returns when it drafts a recipe from a photo or a drink name.
 * Shared by the server route (as the structured-output format) and the client (to type the response).
 * Kept free of numeric range constraints; draftToDrink clamps values instead.
 */
export const DraftSchema = z.object({
  name: z.string().describe('Drink name as it would appear on a menu.'),
  description: z.string().describe('One or two sentences describing the drink.'),
  category: z.enum(CATEGORIES as [string, ...string[]]),
  glass: z.enum(GLASS_TYPES as [string, ...string[]]),
  ice: z.enum(ICE_TYPES as [string, ...string[]]),
  method: z.enum(METHODS as [string, ...string[]]),
  ingredients: z.array(
    z.object({
      name: z.string().describe('Ingredient name in plain words.'),
      amount: z.string().describe('Amount in US units, e.g. "1½ oz", "2 dashes", "top".'),
      catalogId: z.string().nullable().describe('Matching id from the ingredient catalog, or null if none fits.'),
      optional: z.boolean(),
    }),
  ),
  garnish: z.array(
    z.object({
      type: z.enum(GARNISH_TYPES as [string, ...string[]]),
      name: z.string(),
    }),
  ),
  steps: z.array(z.string()),
  visual: z.object({
    fill: z.number().describe('How full the glass is, 0 to 1.'),
    layers: z.array(
      z.object({
        label: z.string(),
        color: z.string().describe('Hex color like #c8742a.'),
        portion: z.number().describe('Relative height of this layer.'),
        opacity: z.number().describe('0.3 for nearly clear liquids up to 0.95 for opaque ones.'),
        ingredientNames: z.array(z.string()).describe('Names (from the ingredients list) that make up this layer.'),
      }),
    ),
    bubbles: z.boolean(),
  }),
  origin: z
    .object({
      country: z.string().describe('ISO 3166-1 alpha-2 country code.'),
      region: z.string().nullable().describe('US state postal code if the drink is from the US, else null.'),
      place: z.string().nullable(),
    })
    .nullable()
    .describe('Where the drink style comes from, if it is a known classic. Null for house originals.'),
  confidence: z.enum(['high', 'medium', 'low']),
  notes: z.string().describe('Anything the user should double-check, e.g. "amounts estimated from the menu".'),
});

export type Draft = z.infer<typeof DraftSchema>;

export interface DraftRequest {
  image?: { data: string; mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' };
  name?: string;
  restaurant?: string;
}

export type DraftResponse = { draft: Draft } | { error: string; message: string };
