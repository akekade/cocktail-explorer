export type IngredientCategory =
  | 'Spirits'
  | 'Liqueurs & Vermouth'
  | 'Wine & Beer'
  | 'Mixers'
  | 'Juices'
  | 'Sweeteners'
  | 'Bitters'
  | 'Fruit & Herbs'
  | 'Pantry';

export interface Ingredient {
  id: string;
  name: string;
  category: IngredientCategory;
  /** Extra words people might type for this ingredient. */
  aliases?: string[];
  /** Other pantry items that can stand in for this one (e.g. you can make lime juice from limes). */
  satisfiedBy?: string[];
}

export const INGREDIENTS: Ingredient[] = [
  // Spirits
  { id: 'bourbon', name: 'Bourbon', category: 'Spirits', aliases: ['bourbon whiskey', 'whiskey', 'whisky'] },
  { id: 'rye', name: 'Rye Whiskey', category: 'Spirits', aliases: ['rye'] },
  { id: 'scotch', name: 'Scotch Whisky', category: 'Spirits', aliases: ['scotch', 'single malt'] },
  { id: 'gin', name: 'Gin', category: 'Spirits', aliases: ['london dry'] },
  { id: 'vodka', name: 'Vodka', category: 'Spirits' },
  { id: 'white-rum', name: 'White Rum', category: 'Spirits', aliases: ['light rum', 'rum', 'silver rum'] },
  { id: 'dark-rum', name: 'Dark Rum', category: 'Spirits', aliases: ['black rum', 'goslings'] },
  { id: 'aged-rum', name: 'Aged Rum', category: 'Spirits', aliases: ['gold rum', 'añejo rum', 'jamaican rum'] },
  { id: 'tequila', name: 'Tequila (Blanco)', category: 'Spirits', aliases: ['tequila', 'blanco', 'silver tequila'] },
  { id: 'cachaca', name: 'Cachaça', category: 'Spirits', aliases: ['cachaca'] },
  { id: 'pisco', name: 'Pisco', category: 'Spirits' },
  { id: 'cognac', name: 'Cognac', category: 'Spirits', aliases: ['brandy'] },

  // Liqueurs & vermouth
  { id: 'campari', name: 'Campari', category: 'Liqueurs & Vermouth' },
  { id: 'aperol', name: 'Aperol', category: 'Liqueurs & Vermouth' },
  { id: 'sweet-vermouth', name: 'Sweet Vermouth', category: 'Liqueurs & Vermouth', aliases: ['rosso vermouth', 'red vermouth'] },
  { id: 'dry-vermouth', name: 'Dry Vermouth', category: 'Liqueurs & Vermouth', aliases: ['white vermouth', 'vermouth'] },
  { id: 'triple-sec', name: 'Triple Sec', category: 'Liqueurs & Vermouth', aliases: ['cointreau', 'orange liqueur', 'curacao', 'grand marnier'] },
  { id: 'coffee-liqueur', name: 'Coffee Liqueur', category: 'Liqueurs & Vermouth', aliases: ['kahlua'] },

  // Wine & beer
  { id: 'champagne', name: 'Champagne', category: 'Wine & Beer', aliases: ['sparkling wine', 'cava'] },
  { id: 'prosecco', name: 'Prosecco', category: 'Wine & Beer' },
  { id: 'red-wine', name: 'Red Wine', category: 'Wine & Beer', aliases: ['wine', 'cabernet', 'merlot', 'pinot noir'] },
  { id: 'lager', name: 'Lager', category: 'Wine & Beer', aliases: ['beer', 'pilsner'] },

  // Mixers
  { id: 'soda-water', name: 'Soda Water', category: 'Mixers', aliases: ['club soda', 'sparkling water', 'seltzer'] },
  { id: 'tonic', name: 'Tonic Water', category: 'Mixers', aliases: ['tonic'] },
  { id: 'ginger-beer', name: 'Ginger Beer', category: 'Mixers' },
  { id: 'cola', name: 'Cola', category: 'Mixers', aliases: ['coke', 'coca cola', 'pepsi'] },
  { id: 'grapefruit-soda', name: 'Grapefruit Soda', category: 'Mixers', aliases: ['squirt', 'jarritos'] },
  { id: 'espresso', name: 'Espresso', category: 'Mixers', aliases: ['coffee'] },
  { id: 'coconut-cream', name: 'Cream of Coconut', category: 'Mixers', aliases: ['coconut cream', 'coco lopez'] },

  // Juices
  { id: 'lime-juice', name: 'Lime Juice', category: 'Juices', satisfiedBy: ['lime'] },
  { id: 'lemon-juice', name: 'Lemon Juice', category: 'Juices', satisfiedBy: ['lemon'] },
  { id: 'cranberry-juice', name: 'Cranberry Juice', category: 'Juices', aliases: ['cranberry'] },
  { id: 'pineapple-juice', name: 'Pineapple Juice', category: 'Juices' },
  { id: 'tomato-juice', name: 'Tomato Juice', category: 'Juices' },

  // Sweeteners
  { id: 'simple-syrup', name: 'Simple Syrup', category: 'Sweeteners', aliases: ['sugar syrup'], satisfiedBy: ['sugar'] },
  { id: 'sugar', name: 'Sugar', category: 'Sweeteners', aliases: ['sugar cube', 'white sugar', 'caster sugar'] },
  { id: 'orgeat', name: 'Orgeat', category: 'Sweeteners', aliases: ['almond syrup'] },

  // Bitters
  { id: 'angostura', name: 'Angostura Bitters', category: 'Bitters', aliases: ['bitters', 'aromatic bitters'] },
  { id: 'orange-bitters', name: 'Orange Bitters', category: 'Bitters' },

  // Fruit & herbs
  { id: 'lime', name: 'Limes', category: 'Fruit & Herbs', aliases: ['lime'] },
  { id: 'lemon', name: 'Lemons', category: 'Fruit & Herbs', aliases: ['lemon'] },
  { id: 'orange', name: 'Oranges', category: 'Fruit & Herbs', aliases: ['orange'] },
  { id: 'mint', name: 'Fresh Mint', category: 'Fruit & Herbs', aliases: ['mint', 'mint leaves', 'spearmint'] },
  { id: 'cherry', name: 'Cocktail Cherries', category: 'Fruit & Herbs', aliases: ['cherry', 'maraschino', 'luxardo cherry'] },
  { id: 'olive', name: 'Olives', category: 'Fruit & Herbs', aliases: ['olive'] },
  { id: 'celery', name: 'Celery', category: 'Fruit & Herbs' },
  { id: 'pineapple', name: 'Pineapple', category: 'Fruit & Herbs' },

  // Pantry
  { id: 'egg-white', name: 'Egg White', category: 'Pantry', aliases: ['egg', 'eggs'] },
  { id: 'salt', name: 'Salt', category: 'Pantry', aliases: ['kosher salt', 'sea salt'] },
  { id: 'black-pepper', name: 'Black Pepper', category: 'Pantry', aliases: ['pepper'] },
  { id: 'worcestershire', name: 'Worcestershire Sauce', category: 'Pantry', aliases: ['worcestershire'] },
  { id: 'hot-sauce', name: 'Hot Sauce', category: 'Pantry', aliases: ['tabasco'] },
  { id: 'coffee-beans', name: 'Coffee Beans', category: 'Pantry' },
];

export const INGREDIENT_BY_ID: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS.map((i) => [i.id, i]),
);

/** Prefix for ingredients that came from user-added drinks and aren't in the catalog. */
export const CUSTOM_PREFIX = 'x:';

export function isCustomIngredient(id: string): boolean {
  return id.startsWith(CUSTOM_PREFIX);
}

export function customIngredientId(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return CUSTOM_PREFIX + (slug || 'ingredient');
}

/**
 * Register off-catalog ingredients (from user drinks) so names resolve everywhere.
 * They go into INGREDIENT_BY_ID so the matcher and lookups treat them like any other id,
 * but not into INGREDIENTS, which is the built-in catalog shown on the shelf.
 */
export function registerCustomIngredients(items: { id: string; name: string }[]): void {
  for (const { id, name } of items) {
    if (!isCustomIngredient(id) || INGREDIENT_BY_ID[id]) continue;
    INGREDIENT_BY_ID[id] = { id, name, category: 'Pantry' };
  }
}

export function customIngredients(): Ingredient[] {
  return Object.values(INGREDIENT_BY_ID).filter((i) => isCustomIngredient(i.id));
}

export function ingredientName(id: string): string {
  return INGREDIENT_BY_ID[id]?.name ?? (isCustomIngredient(id) ? id.slice(CUSTOM_PREFIX.length).replace(/-/g, ' ') : id);
}

/** Search the catalog by name or alias, best matches first. */
export function searchIngredients(query: string, exclude: string[] = []): Ingredient[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { ing: Ingredient; score: number }[] = [];
  for (const ing of [...INGREDIENTS, ...customIngredients()]) {
    if (exclude.includes(ing.id)) continue;
    const names = [ing.name.toLowerCase(), ...(ing.aliases ?? [])];
    let best = Infinity;
    for (const n of names) {
      if (n === q) best = Math.min(best, 0);
      else if (n.startsWith(q)) best = Math.min(best, 1);
      else if (n.split(/[\s(]+/).some((w) => w.startsWith(q))) best = Math.min(best, 2);
      else if (n.includes(q)) best = Math.min(best, 3);
    }
    if (best < Infinity) scored.push({ ing, score: best });
  }
  return scored.sort((a, b) => a.score - b.score || a.ing.name.localeCompare(b.ing.name)).map((s) => s.ing);
}
