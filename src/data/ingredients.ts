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
  { id: 'dark-rum', name: 'Dark Rum', category: 'Spirits', aliases: ['black rum', 'goslings', 'old monk'] },
  { id: 'aged-rum', name: 'Aged Rum', category: 'Spirits', aliases: ['gold rum', 'añejo rum', 'jamaican rum'] },
  { id: 'tequila', name: 'Tequila (Blanco)', category: 'Spirits', aliases: ['tequila', 'blanco', 'silver tequila'] },
  { id: 'cachaca', name: 'Cachaça', category: 'Spirits', aliases: ['cachaca'] },
  { id: 'pisco', name: 'Pisco', category: 'Spirits' },
  { id: 'cognac', name: 'Cognac', category: 'Spirits', aliases: ['brandy'] },
  { id: 'irish-whiskey', name: 'Irish Whiskey', category: 'Spirits', aliases: ['irish', 'jameson'] },
  { id: 'mezcal', name: 'Mezcal', category: 'Spirits', aliases: ['mescal'] },
  { id: 'indian-whisky', name: 'Indian Whisky', category: 'Spirits', aliases: ['amrut', 'paul john', 'rampur'] },
  { id: 'feni', name: 'Feni', category: 'Spirits', aliases: ['fenny', 'cashew feni', 'coconut feni', 'urrak'] },
  { id: 'arrack', name: 'Arrack', category: 'Spirits', aliases: ['batavia arrack', 'ceylon arrack'] },
  { id: 'absinthe', name: 'Absinthe', category: 'Spirits', aliases: ['pastis', 'herbsaint', 'pernod', 'ricard'] },

  // Liqueurs & vermouth
  { id: 'campari', name: 'Campari', category: 'Liqueurs & Vermouth' },
  { id: 'aperol', name: 'Aperol', category: 'Liqueurs & Vermouth' },
  { id: 'sweet-vermouth', name: 'Sweet Vermouth', category: 'Liqueurs & Vermouth', aliases: ['rosso vermouth', 'red vermouth'] },
  { id: 'dry-vermouth', name: 'Dry Vermouth', category: 'Liqueurs & Vermouth', aliases: ['white vermouth', 'vermouth'] },
  { id: 'triple-sec', name: 'Triple Sec', category: 'Liqueurs & Vermouth', aliases: ['cointreau', 'orange liqueur', 'curacao', 'grand marnier'] },
  { id: 'coffee-liqueur', name: 'Coffee Liqueur', category: 'Liqueurs & Vermouth', aliases: ['kahlua'] },
  { id: 'maraschino', name: 'Maraschino Liqueur', category: 'Liqueurs & Vermouth', aliases: ['luxardo', 'maraschino'] },
  { id: 'cherry-liqueur', name: 'Cherry Liqueur', category: 'Liqueurs & Vermouth', aliases: ['cherry heering', 'cherry brandy'] },
  { id: 'amaretto', name: 'Amaretto', category: 'Liqueurs & Vermouth', aliases: ['disaronno', 'almond liqueur'] },
  { id: 'irish-cream', name: 'Irish Cream', category: 'Liqueurs & Vermouth', aliases: ['baileys', 'cream liqueur'] },
  { id: 'drambuie', name: 'Drambuie', category: 'Liqueurs & Vermouth' },
  { id: 'benedictine', name: 'Bénédictine', category: 'Liqueurs & Vermouth', aliases: ['benedictine', 'dom benedictine'] },
  { id: 'green-chartreuse', name: 'Green Chartreuse', category: 'Liqueurs & Vermouth', aliases: ['chartreuse'] },
  { id: 'yellow-chartreuse', name: 'Yellow Chartreuse', category: 'Liqueurs & Vermouth' },
  { id: 'galliano', name: 'Galliano', category: 'Liqueurs & Vermouth' },
  { id: 'lillet-blanc', name: 'Lillet Blanc', category: 'Liqueurs & Vermouth', aliases: ['lillet', 'cocchi americano'] },
  { id: 'amaro-nonino', name: 'Amaro Nonino', category: 'Liqueurs & Vermouth', aliases: ['amaro', 'nonino'] },
  { id: 'fernet', name: 'Fernet-Branca', category: 'Liqueurs & Vermouth', aliases: ['fernet', 'fernet branca'] },
  { id: 'creme-de-cacao', name: 'Crème de Cacao', category: 'Liqueurs & Vermouth', aliases: ['creme de cacao', 'chocolate liqueur'] },
  { id: 'creme-de-menthe', name: 'Crème de Menthe', category: 'Liqueurs & Vermouth', aliases: ['creme de menthe', 'mint liqueur'] },
  { id: 'creme-de-cassis', name: 'Crème de Cassis', category: 'Liqueurs & Vermouth', aliases: ['creme de cassis', 'cassis', 'blackcurrant liqueur'] },
  { id: 'creme-de-violette', name: 'Crème de Violette', category: 'Liqueurs & Vermouth', aliases: ['creme de violette', 'violet liqueur'] },
  { id: 'blackberry-liqueur', name: 'Blackberry Liqueur', category: 'Liqueurs & Vermouth', aliases: ['creme de mure', 'crème de mûre'] },
  { id: 'peach-schnapps', name: 'Peach Schnapps', category: 'Liqueurs & Vermouth', aliases: ['peach liqueur'] },

  // Wine & beer
  { id: 'champagne', name: 'Champagne', category: 'Wine & Beer', aliases: ['sparkling wine', 'cava'] },
  { id: 'prosecco', name: 'Prosecco', category: 'Wine & Beer' },
  { id: 'red-wine', name: 'Red Wine', category: 'Wine & Beer', aliases: ['wine', 'cabernet', 'merlot', 'pinot noir'] },
  { id: 'white-wine', name: 'Dry White Wine', category: 'Wine & Beer', aliases: ['white wine', 'sauvignon blanc', 'aligote'] },
  { id: 'lager', name: 'Lager', category: 'Wine & Beer', aliases: ['beer', 'pilsner'] },

  // Mixers
  { id: 'soda-water', name: 'Soda Water', category: 'Mixers', aliases: ['club soda', 'sparkling water', 'seltzer'] },
  { id: 'tonic', name: 'Tonic Water', category: 'Mixers', aliases: ['tonic'] },
  { id: 'ginger-beer', name: 'Ginger Beer', category: 'Mixers' },
  { id: 'ginger-ale', name: 'Ginger Ale', category: 'Mixers' },
  { id: 'cola', name: 'Cola', category: 'Mixers', aliases: ['coke', 'coca cola', 'pepsi'] },
  { id: 'grapefruit-soda', name: 'Grapefruit Soda', category: 'Mixers', aliases: ['squirt', 'jarritos'] },
  { id: 'lemon-lime-soda', name: 'Lemon-Lime Soda', category: 'Mixers', aliases: ['limca', 'sprite', '7up', '7 up'] },
  { id: 'coconut-water', name: 'Coconut Water', category: 'Mixers', aliases: ['tender coconut'] },
  { id: 'masala-chai', name: 'Masala Chai', category: 'Mixers', aliases: ['chai', 'spiced tea', 'chai tea'] },
  { id: 'espresso', name: 'Espresso', category: 'Mixers', aliases: ['coffee'] },
  { id: 'hot-coffee', name: 'Brewed Coffee', category: 'Mixers', aliases: ['drip coffee', 'hot coffee'] },
  { id: 'clamato', name: 'Clamato', category: 'Mixers', aliases: ['clam juice', 'tomato cocktail'] },
  { id: 'coconut-cream', name: 'Cream of Coconut', category: 'Mixers', aliases: ['coconut cream', 'coco lopez'] },

  // Juices
  { id: 'lime-juice', name: 'Lime Juice', category: 'Juices', satisfiedBy: ['lime'] },
  { id: 'lemon-juice', name: 'Lemon Juice', category: 'Juices', satisfiedBy: ['lemon'] },
  { id: 'cranberry-juice', name: 'Cranberry Juice', category: 'Juices', aliases: ['cranberry'] },
  { id: 'pineapple-juice', name: 'Pineapple Juice', category: 'Juices' },
  { id: 'tomato-juice', name: 'Tomato Juice', category: 'Juices' },
  { id: 'orange-juice', name: 'Orange Juice', category: 'Juices', aliases: ['oj'], satisfiedBy: ['orange'] },
  { id: 'grapefruit-juice', name: 'Grapefruit Juice', category: 'Juices', satisfiedBy: ['grapefruit'] },
  { id: 'passion-fruit', name: 'Passion Fruit Purée', category: 'Juices', aliases: ['passion fruit', 'passion fruit juice', 'passionfruit'] },
  { id: 'aam-panna', name: 'Aam Panna', category: 'Juices', aliases: ['raw mango', 'green mango', 'aam pana', 'aam panha'] },
  { id: 'peach-puree', name: 'White Peach Purée', category: 'Juices', aliases: ['peach puree', 'peach nectar'] },

  // Sweeteners
  { id: 'simple-syrup', name: 'Simple Syrup', category: 'Sweeteners', aliases: ['sugar syrup'], satisfiedBy: ['sugar'] },
  { id: 'sugar', name: 'Sugar', category: 'Sweeteners', aliases: ['sugar cube', 'white sugar', 'caster sugar'] },
  { id: 'orgeat', name: 'Orgeat', category: 'Sweeteners', aliases: ['almond syrup'] },
  { id: 'grenadine', name: 'Grenadine', category: 'Sweeteners', aliases: ['pomegranate syrup'] },
  { id: 'honey', name: 'Honey', category: 'Sweeteners' },
  { id: 'honey-syrup', name: 'Honey Syrup', category: 'Sweeteners', satisfiedBy: ['honey'] },
  { id: 'agave-syrup', name: 'Agave Syrup', category: 'Sweeteners', aliases: ['agave nectar', 'agave'] },
  { id: 'kokum-syrup', name: 'Kokum Syrup', category: 'Sweeteners', aliases: ['kokum', 'kokum sharbat', 'brindao'] },
  { id: 'jaggery', name: 'Jaggery', category: 'Sweeteners', aliases: ['gur', 'panela'] },
  { id: 'raspberry-syrup', name: 'Raspberry Syrup', category: 'Sweeteners' },

  // Bitters
  { id: 'angostura', name: 'Angostura Bitters', category: 'Bitters', aliases: ['bitters', 'aromatic bitters'] },
  { id: 'orange-bitters', name: 'Orange Bitters', category: 'Bitters' },
  { id: 'peychauds', name: "Peychaud's Bitters", category: 'Bitters', aliases: ['peychaud', 'peychauds'] },

  // Fruit & herbs
  { id: 'lime', name: 'Limes', category: 'Fruit & Herbs', aliases: ['lime'] },
  { id: 'lemon', name: 'Lemons', category: 'Fruit & Herbs', aliases: ['lemon'] },
  { id: 'orange', name: 'Oranges', category: 'Fruit & Herbs', aliases: ['orange'] },
  { id: 'mint', name: 'Fresh Mint', category: 'Fruit & Herbs', aliases: ['mint', 'mint leaves', 'spearmint'] },
  { id: 'cherry', name: 'Cocktail Cherries', category: 'Fruit & Herbs', aliases: ['cherry', 'maraschino', 'luxardo cherry'] },
  { id: 'olive', name: 'Olives', category: 'Fruit & Herbs', aliases: ['olive'] },
  { id: 'celery', name: 'Celery', category: 'Fruit & Herbs' },
  { id: 'pineapple', name: 'Pineapple', category: 'Fruit & Herbs' },
  { id: 'grapefruit', name: 'Grapefruit', category: 'Fruit & Herbs' },
  { id: 'blackberries', name: 'Blackberries', category: 'Fruit & Herbs', aliases: ['blackberry'] },
  { id: 'ginger', name: 'Fresh Ginger', category: 'Fruit & Herbs', aliases: ['ginger root'] },
  { id: 'cucumber', name: 'Cucumber', category: 'Fruit & Herbs' },
  { id: 'green-chilli', name: 'Green Chillies', category: 'Fruit & Herbs', aliases: ['green chilli', 'green chili', 'chilli', 'chili'] },

  // Pantry
  { id: 'egg-white', name: 'Egg White', category: 'Pantry', aliases: ['egg', 'eggs'] },
  { id: 'salt', name: 'Salt', category: 'Pantry', aliases: ['kosher salt', 'sea salt'] },
  { id: 'black-salt', name: 'Black Salt', category: 'Pantry', aliases: ['kala namak'] },
  { id: 'black-pepper', name: 'Black Pepper', category: 'Pantry', aliases: ['pepper'] },
  { id: 'worcestershire', name: 'Worcestershire Sauce', category: 'Pantry', aliases: ['worcestershire'] },
  { id: 'hot-sauce', name: 'Hot Sauce', category: 'Pantry', aliases: ['tabasco'] },
  { id: 'coffee-beans', name: 'Coffee Beans', category: 'Pantry' },
  { id: 'cream', name: 'Heavy Cream', category: 'Pantry', aliases: ['cream', 'double cream', 'whipping cream', 'light cream'] },
  { id: 'cumin', name: 'Cumin', category: 'Pantry', aliases: ['jeera'] },
  { id: 'cinnamon', name: 'Cinnamon', category: 'Pantry', aliases: ['cinnamon stick', 'dalchini'] },
  { id: 'nutmeg', name: 'Nutmeg', category: 'Pantry' },
  { id: 'orange-flower-water', name: 'Orange Flower Water', category: 'Pantry', aliases: ['orange blossom water'] },
  { id: 'celery-salt', name: 'Celery Salt', category: 'Pantry' },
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
