import type { Drink, LiquidLayer } from '../data/drinks';

/**
 * How much light each ingredient scatters at full strength, as an optical-depth coefficient.
 * 0 = perfectly clear (spirits, syrups, sodas: they tint light but don't scatter it).
 * Around 1 = hazy (fresh citrus). 3+ = nearly opaque (orange juice, tomato, cream).
 * Color is NOT encoded here: a dark rum or cola is clear, just strongly absorbing.
 */
const SCATTER: Record<string, number> = {
  // a touch of haze
  lager: 0.1,
  'cranberry-juice': 0.1,
  'honey-syrup': 0.15,
  honey: 0.3,
  'raspberry-syrup': 0.15,
  sugar: 0.2,
  absinthe: 0.3, // louches a little when diluted
  'ginger-ale': 0.05,
  'coconut-water': 0.3,
  'kokum-syrup': 0.2,
  jaggery: 0.4,
  // hazy
  cucumber: 0.4,
  cumin: 0.5,
  'masala-chai': 0.5, // strained tea, no milk
  mint: 0.4,
  ginger: 0.5,
  'ginger-beer': 0.6,
  'lime-juice': 1,
  'lemon-juice': 1,
  lime: 1,
  lemon: 1,
  'grapefruit-juice': 1.2,
  worcestershire: 1,
  'hot-sauce': 1,
  'black-pepper': 0.5,
  olive: 0.5,
  blackberries: 1,
  'hot-coffee': 1.5, // dark, but you can see through a thin layer of brewed coffee
  // cloudy
  'aam-panna': 2.5,
  orgeat: 2,
  orange: 2,
  pineapple: 2,
  'pineapple-juice': 2.5,
  'passion-fruit': 2.5,
  'orange-juice': 3,
  'peach-puree': 3,
  'egg-white': 3,
  espresso: 4,
  clamato: 4,
  // opaque
  'tomato-juice': 5,
  cream: 6,
  'irish-cream': 6,
  'coconut-cream': 6,
};

/** Off-catalog ingredients from user drinks: assume a little haze. */
const UNKNOWN_SCATTER = 0.2;

const FRACTIONS: Record<string, number> = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

/** Rough volume in ounces from a recipe amount like "1½ oz", "2 dashes", "to top". */
export function amountOz(amount: string): number {
  const a = amount.toLowerCase();
  const num = (s: string) => {
    const m = s.match(/(\d+(?:\.\d+)?)?\s*([¼½¾⅓⅔⅛])?/);
    if (!m || (!m[1] && !m[2])) return NaN;
    return (m[1] ? parseFloat(m[1]) : 0) + (m[2] ? FRACTIONS[m[2]] : 0);
  };
  const oz = a.match(/(\d+(?:\.\d+)?\s*[¼½¾⅓⅔⅛]?|[¼½¾⅓⅔⅛])\s*oz/);
  if (oz) return num(oz[1]);
  const ml = a.match(/(\d+(?:\.\d+)?)\s*ml/);
  if (ml) return parseFloat(ml[1]) / 30;
  const cl = a.match(/(\d+(?:\.\d+)?)\s*cl/);
  if (cl) return parseFloat(cl[1]) / 3;
  if (/top|fill/.test(a)) return 3;
  if (/splash/.test(a)) return 0.5;
  if (/dash|drop|rinse|grating|pinch|rim/.test(a)) return 0.03;
  if (/tbsp|tablespoon/.test(a)) return 0.5 * (num(a) || 1);
  if (/tsp|teaspoon|barspoon|bar spoon/.test(a)) return 0.17 * (num(a) || 1);
  if (/cube|slice|leaves|sprig|wedge/.test(a)) return 0.15;
  const n = num(a);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/** A foam, crema or cream cap: matte and opaque, unlike the liquid under it. */
export function isFoam(layer: LiquidLayer): boolean {
  return /foam|crema|meringue|whipped|cream float/i.test(layer.label);
}

/**
 * How cloudy a layer is, 0 (crystal clear) to 1 (opaque), from what's actually in it:
 * Beer–Lambert style, 1 − exp(−Σ fraction × scatter), plus a bit of aeration for shaken or blended drinks.
 */
export function layerTurbidity(drink: Drink, layer: LiquidLayer): number {
  if (isFoam(layer)) return 0.95;

  const parts: { oz: number; k: number }[] = [];
  for (const ing of drink.ingredients) {
    const options = [ing.id, ...(ing.alt ?? [])];
    const hit = options.find((id) => layer.ids.includes(id));
    if (!hit) continue;
    parts.push({ oz: amountOz(ing.amount), k: SCATTER[hit] ?? (hit.startsWith('x:') ? UNKNOWN_SCATTER : 0) });
  }
  // a layer whose ids aren't in the recipe list (e.g. garnish-only) — score its ids equally
  if (!parts.length) for (const id of layer.ids) parts.push({ oz: 1, k: SCATTER[id] ?? 0 });
  if (!parts.length) return 0;

  const total = parts.reduce((s, p) => s + p.oz, 0) || 1;
  const depth = parts.reduce((s, p) => s + (p.oz / total) * p.k, 0);
  let t = 1 - Math.exp(-depth);

  // shaking clouds a drink with tiny air bubbles; blending even more. Only if there's something to cloud.
  const aerate = drink.method === 'Blended' ? 0.35 : drink.method === 'Shaken' && depth > 0.02 ? 0.15 : 0;
  t += (1 - t) * aerate;
  return Math.min(1, Math.max(0, t));
}
