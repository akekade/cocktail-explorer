import type { Drink, GarnishType } from '../data/drinks';
import { GLASS_NAMES, ICE_NAMES } from '../data/drinks';
import type { Part } from '../components/three/parts';

export const GARNISH_INGREDIENT: Record<GarnishType, string[]> = {
  'orange-peel': ['orange'],
  'lemon-twist': ['lemon'],
  'orange-wheel': ['orange'],
  'lime-wheel': ['lime'],
  'lemon-wheel': ['lemon'],
  'lime-wedge': ['lime'],
  'lemon-wedge': ['lemon'],
  'pineapple-wedge': ['pineapple'],
  cherry: ['cherry'],
  olive: ['olive'],
  'mint-sprig': ['mint'],
  'salt-rim': ['salt'],
  'sugar-rim': ['sugar'],
  umbrella: [],
  'coffee-beans': ['coffee-beans'],
  celery: ['celery'],
  'bitters-drops': ['angostura'],
  'green-chilli': ['green-chilli'],
  'cinnamon-stick': ['cinnamon'],
};

export interface DrinkParts {
  glass: Part;
  layers: Part[];
  ice: Part | null;
  garnish: Part[];
  all: Part[];
}

export function buildParts(drink: Drink): DrinkParts {
  const glass: Part = { key: 'glass', kind: 'glass', label: GLASS_NAMES[drink.glass], ids: [] };
  const layers: Part[] = drink.visual.layers.map((l, i) => ({ key: `layer-${i}`, kind: 'liquid', label: l.label, ids: l.ids }));
  const ice: Part | null = drink.ice === 'none' ? null : { key: 'ice', kind: 'ice', label: ICE_NAMES[drink.ice], ids: [] };
  const garnish: Part[] = drink.garnish.map((g, i) => ({ key: `garnish-${i}`, kind: 'garnish', label: g.name, ids: GARNISH_INGREDIENT[g.type] }));
  return { glass, layers, ice, garnish, all: [glass, ...layers, ...(ice ? [ice] : []), ...garnish] };
}

/** The part to highlight when the user clicks an ingredient row in the recipe. */
export function partForIngredient(parts: DrinkParts, id: string): Part | null {
  return parts.layers.find((p) => p.ids.includes(id)) ?? parts.garnish.find((p) => p.ids.includes(id)) ?? null;
}
