import {
  CATEGORIES,
  GARNISH_TYPES,
  GLASS_TYPES,
  ICE_TYPES,
  METHODS,
  type Category,
  type Drink,
  type DrinkIngredient,
  type GarnishType,
  type GlassType,
  type IceType,
  type LiquidLayer,
} from '../data/drinks';
import { INGREDIENT_BY_ID, customIngredientId } from '../data/ingredients';
import { normalizeIngredient } from './matcher';
import type { Draft } from './draftSchema';

const clamp = (n: number, lo: number, hi: number, fallback: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback);
const pick = <T extends string>(value: string, allowed: readonly T[], fallback: T): T =>
  (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
const isHex = (c: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.trim());

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'drink'
  );
}

export function newUserDrinkId(name: string): string {
  return `u-${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Resolve an ingredient from the draft to a catalog id, or a custom `x:` id. */
export function resolveIngredientId(name: string, catalogId: string | null): string {
  if (catalogId && INGREDIENT_BY_ID[catalogId] && !catalogId.startsWith('x:')) return catalogId;
  return normalizeIngredient(name) ?? customIngredientId(name);
}

export interface DrinkExtras {
  id?: string;
  restaurant?: string;
  photoId?: string;
  addedAt?: number;
}

/** Turn Claude's draft into a valid Drink, fixing anything out of range instead of failing. */
export function draftToDrink(draft: Draft, extras: DrinkExtras = {}): { drink: Drink; customNames: { id: string; name: string }[] } {
  const customNames: { id: string; name: string }[] = [];
  const idByName = new Map<string, string>();

  const ingredients: DrinkIngredient[] = [];
  for (const ing of draft.ingredients) {
    const name = ing.name.trim();
    if (!name) continue;
    const id = resolveIngredientId(name, ing.catalogId);
    idByName.set(name.toLowerCase(), id);
    if (id.startsWith('x:')) customNames.push({ id, name });
    if (ingredients.some((i) => i.id === id)) continue; // same ingredient listed twice
    ingredients.push({ id, amount: ing.amount.trim() || 'to taste', ...(ing.optional ? { optional: true } : {}) });
  }

  let layers: LiquidLayer[] = draft.visual.layers.map((l) => ({
    label: l.label.trim() || 'Drink',
    ids: l.ingredientNames.map((n) => idByName.get(n.trim().toLowerCase())).filter((x): x is string => !!x),
    color: isHex(l.color) ? l.color.trim() : '#d9a25c',
    portion: clamp(l.portion, 0.05, 10, 1),
    opacity: clamp(l.opacity, 0.2, 0.98, 0.8),
  }));
  if (layers.length === 0) {
    layers = [{ label: draft.name || 'Drink', ids: ingredients.map((i) => i.id), color: '#d9a25c', portion: 1, opacity: 0.8 }];
  }

  const drink: Drink = {
    id: extras.id ?? newUserDrinkId(draft.name),
    name: draft.name.trim() || 'Untitled drink',
    category: pick<Category>(draft.category, CATEGORIES, 'Sours'),
    description: draft.description.trim(),
    glass: pick<GlassType>(draft.glass, GLASS_TYPES, 'rocks'),
    ice: pick<IceType>(draft.ice, ICE_TYPES, 'cubes'),
    method: pick<Drink['method']>(draft.method, METHODS, 'Shaken'),
    ingredients,
    garnish: draft.garnish
      .filter((g) => (GARNISH_TYPES as string[]).includes(g.type))
      .map((g) => ({ type: g.type as GarnishType, name: g.name.trim() || g.type })),
    steps: draft.steps.map((s) => s.trim()).filter(Boolean),
    visual: {
      fill: clamp(draft.visual.fill, 0.2, 0.95, 0.75),
      layers,
      ...(draft.visual.bubbles ? { bubbles: true } : {}),
    },
    source: { kind: 'user', addedAt: extras.addedAt ?? Date.now(), ...(extras.restaurant ? { restaurant: extras.restaurant } : {}), ...(extras.photoId ? { photoId: extras.photoId } : {}) },
  };

  const o = draft.origin;
  if (o && /^[A-Z]{2}$/i.test(o.country)) {
    drink.origin = {
      country: o.country.toUpperCase(),
      ...(o.region && /^[A-Z]{2}$/i.test(o.region) && o.country.toUpperCase() === 'US' ? { region: o.region.toUpperCase() } : {}),
      ...(o.place ? { place: o.place } : {}),
    };
  }

  return { drink, customNames };
}

/** A blank draft for "fill in manually" (also the shape the review form edits). */
export function emptyDraft(name = ''): Draft {
  return {
    name,
    description: '',
    category: 'Sours',
    glass: 'coupe',
    ice: 'none',
    method: 'Shaken',
    ingredients: [{ name: '', amount: '', catalogId: null, optional: false }],
    garnish: [],
    steps: [''],
    visual: { fill: 0.75, layers: [{ label: name || 'Drink', color: '#d9a25c', portion: 1, opacity: 0.8, ingredientNames: [] }], bubbles: false },
    origin: null,
    confidence: 'high',
    notes: '',
  };
}

/** Turn a saved drink back into an editable draft (for Edit). */
export function drinkToDraft(drink: Drink, nameOf: (id: string) => string): Draft {
  return {
    name: drink.name,
    description: drink.description,
    category: drink.category,
    glass: drink.glass,
    ice: drink.ice,
    method: drink.method,
    ingredients: drink.ingredients.map((i) => ({ name: nameOf(i.id), amount: i.amount, catalogId: i.id.startsWith('x:') ? null : i.id, optional: !!i.optional })),
    garnish: drink.garnish.map((g) => ({ type: g.type, name: g.name })),
    steps: drink.steps,
    visual: {
      fill: drink.visual.fill,
      layers: drink.visual.layers.map((l) => ({ label: l.label, color: l.color, portion: l.portion, opacity: l.opacity ?? 0.8, ingredientNames: l.ids.map(nameOf) })),
      bubbles: !!drink.visual.bubbles,
    },
    origin: drink.origin ? { country: drink.origin.country, region: drink.origin.region ?? null, place: drink.origin.place ?? null } : null,
    confidence: 'high',
    notes: '',
  };
}
