import { CLASSIC_DRINKS } from './classicDrinks';
import { INDIAN_DRINKS } from './indianDrinks';

export type GlassType =
  | 'rocks'
  | 'highball'
  | 'collins'
  | 'coupe'
  | 'martini'
  | 'nick-nora'
  | 'margarita'
  | 'hurricane'
  | 'copper-mug'
  | 'julep-cup'
  | 'shot'
  | 'wine'
  | 'flute'
  | 'pint'
  | 'glencairn';

export type IceType = 'none' | 'big-cube' | 'sphere' | 'cubes' | 'crushed';

export type GarnishType =
  | 'orange-peel'
  | 'lemon-twist'
  | 'orange-wheel'
  | 'lime-wheel'
  | 'lemon-wheel'
  | 'lime-wedge'
  | 'lemon-wedge'
  | 'pineapple-wedge'
  | 'cherry'
  | 'olive'
  | 'mint-sprig'
  | 'salt-rim'
  | 'sugar-rim'
  | 'umbrella'
  | 'coffee-beans'
  | 'celery'
  | 'bitters-drops'
  | 'green-chilli'
  | 'cinnamon-stick';

export type Category = 'Spirit-Forward' | 'Sours' | 'Highballs' | 'Tiki & Tropical' | 'Sparkling' | 'Neat & Simple';

export interface DrinkIngredient {
  id: string;
  amount: string;
  /** Other ingredient ids that work just as well. */
  alt?: string[];
  optional?: boolean;
  note?: string;
}

export interface Garnish {
  type: GarnishType;
  name: string;
}

export interface LiquidLayer {
  label: string;
  /** Ingredient ids that make up this layer (for highlighting). */
  ids: string[];
  color: string;
  /** Relative height of this layer. */
  portion: number;
  opacity?: number;
}

/** Where a drink comes from. Codes are ISO 3166-1 alpha-2; region is a US state postal code. */
export interface Origin {
  country: string;
  region?: string;
  place?: string;
  /** Caveats, e.g. a disputed origin. */
  note?: string;
}

/** Set on drinks the user added themselves. */
export interface DrinkSource {
  kind: 'user';
  restaurant?: string;
  photoId?: string;
  addedAt: number;
}

export interface Drink {
  id: string;
  name: string;
  origin?: Origin;
  source?: DrinkSource;
  category: Category;
  description: string;
  glass: GlassType;
  ice: IceType;
  method: 'Stirred' | 'Shaken' | 'Built' | 'Muddled' | 'Blended' | 'Poured';
  ingredients: DrinkIngredient[];
  garnish: Garnish[];
  steps: string[];
  visual: {
    /** 0..1 how full the glass is. */
    fill: number;
    /** Bottom to top. */
    layers: LiquidLayer[];
    bubbles?: boolean;
  };
}

export const GLASS_NAMES: Record<GlassType, string> = {
  rocks: 'Rocks / Old Fashioned glass',
  highball: 'Highball glass',
  collins: 'Collins glass',
  coupe: 'Coupe',
  martini: 'Martini glass',
  'nick-nora': 'Nick & Nora glass',
  margarita: 'Margarita glass',
  hurricane: 'Hurricane glass',
  'copper-mug': 'Copper mug',
  'julep-cup': 'Julep cup',
  shot: 'Shot glass',
  wine: 'Wine glass',
  flute: 'Champagne flute',
  pint: 'Nonic pint glass',
  glencairn: 'Glencairn whisky glass',
};

export const ICE_NAMES: Record<IceType, string> = {
  none: 'No ice (served up)',
  'big-cube': 'One large cube',
  sphere: 'Ice sphere',
  cubes: 'Ice cubes',
  crushed: 'Crushed ice',
};

export const DRINKS: Drink[] = [
  // ───────────── Spirit-forward ─────────────
  {
    id: 'old-fashioned',
    name: 'Old Fashioned',
    origin: { country: 'US', region: 'KY', place: 'Louisville', note: 'The Pendennis Club in Louisville claims it; the recipe is older than any one bar.' },
    category: 'Spirit-Forward',
    description: 'Whiskey, a little sugar and bitters. One of the oldest cocktails there is, and still the benchmark.',
    glass: 'rocks',
    ice: 'big-cube',
    method: 'Stirred',
    ingredients: [
      { id: 'bourbon', amount: '2 oz', alt: ['rye'] },
      { id: 'simple-syrup', amount: '¼ oz', note: 'or 1 sugar cube' },
      { id: 'angostura', amount: '2 dashes' },
      { id: 'orange-bitters', amount: '1 dash', optional: true },
    ],
    garnish: [
      { type: 'orange-peel', name: 'Orange peel' },
      { type: 'cherry', name: 'Cocktail cherry' },
    ],
    steps: [
      'Add the simple syrup and bitters to a mixing glass. (If using a sugar cube, muddle it with the bitters and a splash of water.)',
      'Add the whiskey and fill the mixing glass with ice.',
      'Stir for 20–30 seconds until well chilled.',
      'Strain into a rocks glass over one large ice cube.',
      'Express the orange peel over the drink by twisting it skin-side down, rub it on the rim, then drop it in with a cherry.',
    ],
    visual: {
      fill: 0.62,
      layers: [{ label: 'Whiskey, sugar & bitters', ids: ['bourbon', 'simple-syrup', 'angostura', 'orange-bitters'], color: '#a24f12', portion: 1, opacity: 0.8 }],
    },
  },
  {
    id: 'manhattan',
    name: 'Manhattan',
    origin: { country: 'US', region: 'NY', place: 'New York City' },
    category: 'Spirit-Forward',
    description: 'Rye, sweet vermouth and bitters, stirred and served up. Rich, spicy and smooth.',
    glass: 'nick-nora',
    ice: 'none',
    method: 'Stirred',
    ingredients: [
      { id: 'rye', amount: '2 oz', alt: ['bourbon'] },
      { id: 'sweet-vermouth', amount: '1 oz' },
      { id: 'angostura', amount: '2 dashes' },
    ],
    garnish: [{ type: 'cherry', name: 'Brandied or Luxardo cherry' }],
    steps: [
      'Add rye, sweet vermouth and bitters to a mixing glass.',
      'Fill with ice and stir for about 30 seconds.',
      'Strain into a chilled Nick & Nora or coupe.',
      'Garnish with a cherry.',
    ],
    visual: {
      fill: 0.8,
      layers: [{ label: 'Rye, sweet vermouth & bitters', ids: ['rye', 'sweet-vermouth', 'angostura'], color: '#7a2810', portion: 1, opacity: 0.85 }],
    },
  },
  {
    id: 'negroni',
    name: 'Negroni',
    origin: { country: 'IT', place: 'Florence', note: 'Said to be first mixed for Count Camillo Negroni around 1919.' },
    category: 'Spirit-Forward',
    description: 'Equal parts gin, Campari and sweet vermouth. Bitter, bright and very easy to remember.',
    glass: 'rocks',
    ice: 'big-cube',
    method: 'Stirred',
    ingredients: [
      { id: 'gin', amount: '1 oz' },
      { id: 'campari', amount: '1 oz' },
      { id: 'sweet-vermouth', amount: '1 oz' },
    ],
    garnish: [{ type: 'orange-peel', name: 'Orange peel' }],
    steps: [
      'Add gin, Campari and sweet vermouth to a mixing glass with ice.',
      'Stir for about 20 seconds until chilled.',
      'Strain into a rocks glass over a large ice cube.',
      'Express an orange peel over the top and drop it in.',
    ],
    visual: {
      fill: 0.62,
      layers: [{ label: 'Gin, Campari & sweet vermouth', ids: ['gin', 'campari', 'sweet-vermouth'], color: '#b81d17', portion: 1, opacity: 0.85 }],
    },
  },
  {
    id: 'boulevardier',
    name: 'Boulevardier',
    origin: { country: 'FR', place: 'Paris', note: "Harry's New York Bar, 1920s." },
    category: 'Spirit-Forward',
    description: 'A Negroni made with whiskey instead of gin. Warmer, rounder and a little richer.',
    glass: 'rocks',
    ice: 'sphere',
    method: 'Stirred',
    ingredients: [
      { id: 'bourbon', amount: '1¼ oz', alt: ['rye'] },
      { id: 'campari', amount: '1 oz' },
      { id: 'sweet-vermouth', amount: '1 oz' },
    ],
    garnish: [{ type: 'orange-peel', name: 'Orange peel' }],
    steps: [
      'Add bourbon, Campari and sweet vermouth to a mixing glass with ice.',
      'Stir until well chilled, about 30 seconds.',
      'Strain into a rocks glass over a large ice sphere (or serve up in a coupe).',
      'Garnish with an orange peel.',
    ],
    visual: {
      fill: 0.6,
      layers: [{ label: 'Bourbon, Campari & sweet vermouth', ids: ['bourbon', 'campari', 'sweet-vermouth'], color: '#8c2414', portion: 1, opacity: 0.86 }],
    },
  },
  {
    id: 'martini',
    name: 'Dry Martini',
    origin: { country: 'US', region: 'NY', place: 'New York City', note: 'Disputed: Martinez, California also claims it.' },
    category: 'Spirit-Forward',
    description: 'Gin and dry vermouth, stirred very cold. Crisp, clean and endlessly adjustable.',
    glass: 'martini',
    ice: 'none',
    method: 'Stirred',
    ingredients: [
      { id: 'gin', amount: '2½ oz', alt: ['vodka'] },
      { id: 'dry-vermouth', amount: '½ oz' },
      { id: 'orange-bitters', amount: '1 dash', optional: true },
    ],
    garnish: [{ type: 'olive', name: 'Olives on a pick (or a lemon twist)' }],
    steps: [
      'Chill a martini glass in the freezer or with ice water.',
      'Add gin, dry vermouth and bitters to a mixing glass filled with ice.',
      'Stir for 30 seconds. A martini should be very cold.',
      'Strain into the chilled glass.',
      'Garnish with olives on a pick or an expressed lemon twist.',
    ],
    visual: {
      fill: 0.78,
      layers: [{ label: 'Gin & dry vermouth', ids: ['gin', 'dry-vermouth', 'orange-bitters'], color: '#e9f0dc', portion: 1, opacity: 0.38 }],
    },
  },
  {
    id: 'espresso-martini',
    name: 'Espresso Martini',
    origin: { country: 'GB', place: 'London', note: 'Dick Bradsell, 1980s.' },
    category: 'Spirit-Forward',
    description: 'Vodka, coffee liqueur and fresh espresso, shaken hard until a thick crema forms on top.',
    glass: 'martini',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'vodka', amount: '2 oz' },
      { id: 'coffee-liqueur', amount: '½ oz' },
      { id: 'espresso', amount: '1 oz', note: 'freshly brewed' },
      { id: 'simple-syrup', amount: '¼ oz', optional: true },
    ],
    garnish: [{ type: 'coffee-beans', name: '3 coffee beans' }],
    steps: [
      'Brew a shot of espresso and let it cool slightly.',
      'Add vodka, coffee liqueur, espresso and syrup to a shaker with ice.',
      'Shake very hard for 15 seconds. This is what builds the foam.',
      'Double-strain into a chilled martini glass or coupe.',
      'Float three coffee beans on the crema.',
    ],
    visual: {
      fill: 0.8,
      layers: [
        { label: 'Vodka, coffee liqueur & espresso', ids: ['vodka', 'coffee-liqueur', 'espresso', 'simple-syrup'], color: '#24120a', portion: 0.84, opacity: 0.96 },
        { label: 'Espresso crema', ids: ['espresso'], color: '#c48c56', portion: 0.16, opacity: 1 },
      ],
    },
  },

  // ───────────── Sours ─────────────
  {
    id: 'whiskey-sour',
    name: 'Whiskey Sour',
    origin: { country: 'US' },
    category: 'Sours',
    description: 'Bourbon, lemon and sugar, with optional egg white for a silky foam cap.',
    glass: 'rocks',
    ice: 'cubes',
    method: 'Shaken',
    ingredients: [
      { id: 'bourbon', amount: '2 oz', alt: ['rye'] },
      { id: 'lemon-juice', amount: '¾ oz' },
      { id: 'simple-syrup', amount: '¾ oz' },
      { id: 'egg-white', amount: '1', optional: true },
    ],
    garnish: [
      { type: 'bitters-drops', name: 'Angostura drops' },
      { type: 'cherry', name: 'Cocktail cherry' },
    ],
    steps: [
      'Add bourbon, lemon juice, simple syrup and egg white (if using) to a shaker.',
      'Dry shake (no ice) for 15 seconds to whip the egg white.',
      'Add ice and shake again until well chilled.',
      'Strain into a rocks glass over fresh ice.',
      'Dot a few drops of Angostura on the foam and add a cherry.',
    ],
    visual: {
      fill: 0.8,
      layers: [
        { label: 'Bourbon, lemon & syrup', ids: ['bourbon', 'lemon-juice', 'simple-syrup'], color: '#d9a03c', portion: 0.8, opacity: 0.8 },
        { label: 'Egg white foam', ids: ['egg-white'], color: '#f4ecd6', portion: 0.2, opacity: 1 },
      ],
    },
  },
  {
    id: 'margarita',
    name: 'Margarita',
    origin: { country: 'MX', note: 'Several Mexican bars claim it, from Tijuana to Ensenada.' },
    category: 'Sours',
    description: 'Tequila, orange liqueur and lime with a salted rim. Bright, tart and refreshing.',
    glass: 'margarita',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'tequila', amount: '2 oz' },
      { id: 'triple-sec', amount: '1 oz' },
      { id: 'lime-juice', amount: '1 oz' },
      { id: 'simple-syrup', amount: '¼ oz', optional: true, note: 'or agave syrup' },
    ],
    garnish: [
      { type: 'salt-rim', name: 'Salt rim' },
      { type: 'lime-wheel', name: 'Lime wheel' },
    ],
    steps: [
      'Run a lime wedge around the rim of the glass and dip it in salt.',
      'Add tequila, triple sec, lime juice and syrup to a shaker with ice.',
      'Shake for 12–15 seconds until cold.',
      'Strain into the salt-rimmed glass (or over fresh ice in a rocks glass).',
      'Garnish with a lime wheel.',
    ],
    visual: {
      fill: 0.72,
      layers: [{ label: 'Tequila, triple sec & lime', ids: ['tequila', 'triple-sec', 'lime-juice', 'simple-syrup'], color: '#dde59a', portion: 1, opacity: 0.7 }],
    },
  },
  {
    id: 'daiquiri',
    name: 'Daiquiri',
    origin: { country: 'CU', place: 'Daiquirí / Havana' },
    category: 'Sours',
    description: 'Rum, lime and sugar. The classic version is shaken and served up, not frozen.',
    glass: 'coupe',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'white-rum', amount: '2 oz' },
      { id: 'lime-juice', amount: '1 oz' },
      { id: 'simple-syrup', amount: '¾ oz' },
    ],
    garnish: [{ type: 'lime-wheel', name: 'Lime wheel' }],
    steps: [
      'Add rum, lime juice and simple syrup to a shaker with ice.',
      'Shake hard for about 12 seconds.',
      'Double-strain into a chilled coupe.',
      'Garnish with a lime wheel.',
    ],
    visual: {
      fill: 0.8,
      layers: [{ label: 'Rum, lime & syrup', ids: ['white-rum', 'lime-juice', 'simple-syrup'], color: '#eaeec6', portion: 1, opacity: 0.6 }],
    },
  },
  {
    id: 'cosmopolitan',
    name: 'Cosmopolitan',
    origin: { country: 'US', region: 'NY', place: 'New York City', note: 'Popularized in Manhattan; Miami and Provincetown, MA also claim it.' },
    category: 'Sours',
    description: 'Citrus vodka, orange liqueur, cranberry and lime: tart, pink and very 1990s.',
    glass: 'martini',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'vodka', amount: '1½ oz', note: 'citrus vodka if you have it' },
      { id: 'triple-sec', amount: '1 oz' },
      { id: 'cranberry-juice', amount: '1 oz' },
      { id: 'lime-juice', amount: '½ oz' },
    ],
    garnish: [{ type: 'orange-peel', name: 'Flamed orange peel' }],
    steps: [
      'Add vodka, triple sec, cranberry and lime juice to a shaker with ice.',
      'Shake until well chilled.',
      'Strain into a chilled martini glass.',
      'Garnish with an orange peel (flame it over the drink if you want to show off).',
    ],
    visual: {
      fill: 0.78,
      layers: [{ label: 'Vodka, triple sec, cranberry & lime', ids: ['vodka', 'triple-sec', 'cranberry-juice', 'lime-juice'], color: '#e2406c', portion: 1, opacity: 0.8 }],
    },
  },
  {
    id: 'sidecar',
    name: 'Sidecar',
    origin: { country: 'FR', place: 'Paris', note: 'London also claims it.' },
    category: 'Sours',
    description: 'Cognac, orange liqueur and lemon with a sugared rim. Elegant and gently sweet.',
    glass: 'coupe',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'cognac', amount: '2 oz' },
      { id: 'triple-sec', amount: '¾ oz' },
      { id: 'lemon-juice', amount: '¾ oz' },
    ],
    garnish: [
      { type: 'sugar-rim', name: 'Sugar rim' },
      { type: 'orange-peel', name: 'Orange peel' },
    ],
    steps: [
      'Coat the rim of a coupe with sugar (moisten it with a lemon wedge first).',
      'Add cognac, triple sec and lemon juice to a shaker with ice.',
      'Shake until cold.',
      'Strain into the sugar-rimmed coupe.',
      'Garnish with an orange peel.',
    ],
    visual: {
      fill: 0.8,
      layers: [{ label: 'Cognac, triple sec & lemon', ids: ['cognac', 'triple-sec', 'lemon-juice'], color: '#d88a2c', portion: 1, opacity: 0.8 }],
    },
  },
  {
    id: 'pisco-sour',
    name: 'Pisco Sour',
    origin: { country: 'PE', place: 'Lima', note: 'Chile also claims it as a national drink.' },
    category: 'Sours',
    description: "Peru's national drink: pisco, lime and sugar under a thick egg-white foam with bitters on top.",
    glass: 'coupe',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'pisco', amount: '2 oz' },
      { id: 'lime-juice', amount: '1 oz', alt: ['lemon-juice'] },
      { id: 'simple-syrup', amount: '¾ oz' },
      { id: 'egg-white', amount: '1' },
      { id: 'angostura', amount: '3 drops', optional: true, note: 'for garnish' },
    ],
    garnish: [{ type: 'bitters-drops', name: 'Angostura bitters drops' }],
    steps: [
      'Add pisco, lime juice, syrup and egg white to a shaker.',
      'Dry shake (no ice) hard for 15 seconds.',
      'Add ice and shake again until well chilled.',
      'Strain into a coupe and let the foam settle.',
      'Dot three drops of Angostura on the foam.',
    ],
    visual: {
      fill: 0.85,
      layers: [
        { label: 'Pisco, lime & syrup', ids: ['pisco', 'lime-juice', 'simple-syrup'], color: '#efe6b4', portion: 0.72, opacity: 0.75 },
        { label: 'Egg white foam', ids: ['egg-white'], color: '#fbf6ea', portion: 0.28, opacity: 1 },
      ],
    },
  },
  {
    id: 'french-75',
    name: 'French 75',
    origin: { country: 'FR', place: 'Paris' },
    category: 'Sparkling',
    description: 'A gin sour topped with Champagne. Festive and dangerously easy to drink.',
    glass: 'flute',
    ice: 'none',
    method: 'Shaken',
    ingredients: [
      { id: 'gin', amount: '1 oz' },
      { id: 'lemon-juice', amount: '½ oz' },
      { id: 'simple-syrup', amount: '½ oz' },
      { id: 'champagne', amount: '3 oz', alt: ['prosecco'] },
    ],
    garnish: [{ type: 'lemon-twist', name: 'Lemon twist' }],
    steps: [
      'Add gin, lemon juice and simple syrup to a shaker with ice.',
      'Shake briefly until chilled.',
      'Strain into a Champagne flute.',
      'Top slowly with Champagne.',
      'Garnish with a lemon twist.',
    ],
    visual: {
      fill: 0.85,
      layers: [{ label: 'Gin, lemon, syrup & Champagne', ids: ['gin', 'lemon-juice', 'simple-syrup', 'champagne'], color: '#f2e7a8', portion: 1, opacity: 0.6 }],
      bubbles: true,
    },
  },

  // ───────────── Highballs ─────────────
  {
    id: 'gin-tonic',
    name: 'Gin & Tonic',
    origin: { country: 'IN', note: 'Born in British India, where the British mixed gin into the tonic they took against malaria.' },
    category: 'Highballs',
    description: 'Gin and tonic over plenty of ice. Simple, but the details (cold glass, fresh tonic) matter.',
    glass: 'highball',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'gin', amount: '2 oz' },
      { id: 'tonic', amount: '4–5 oz' },
    ],
    garnish: [{ type: 'lime-wedge', name: 'Lime wedge' }],
    steps: [
      'Fill a highball glass to the top with ice.',
      'Pour in the gin.',
      'Top with cold tonic water, pouring down a bar spoon to keep the bubbles.',
      'Give it one gentle stir and garnish with a lime wedge.',
    ],
    visual: {
      fill: 0.85,
      layers: [{ label: 'Gin & tonic', ids: ['gin', 'tonic'], color: '#eef6f6', portion: 1, opacity: 0.3 }],
      bubbles: true,
    },
  },
  {
    id: 'tom-collins',
    name: 'Tom Collins',
    origin: { country: 'GB', place: 'London' },
    category: 'Highballs',
    description: 'Essentially a fizzy gin lemonade, served tall over ice.',
    glass: 'collins',
    ice: 'cubes',
    method: 'Shaken',
    ingredients: [
      { id: 'gin', amount: '2 oz' },
      { id: 'lemon-juice', amount: '1 oz' },
      { id: 'simple-syrup', amount: '½ oz' },
      { id: 'soda-water', amount: 'top (~2 oz)' },
    ],
    garnish: [
      { type: 'lemon-wheel', name: 'Lemon wheel' },
      { type: 'cherry', name: 'Cocktail cherry' },
    ],
    steps: [
      'Add gin, lemon juice and simple syrup to a shaker with ice and shake briefly.',
      'Strain into a Collins glass filled with fresh ice.',
      'Top with soda water.',
      'Garnish with a lemon wheel and a cherry.',
    ],
    visual: {
      fill: 0.86,
      layers: [{ label: 'Gin, lemon, syrup & soda', ids: ['gin', 'lemon-juice', 'simple-syrup', 'soda-water'], color: '#f2efcc', portion: 1, opacity: 0.45 }],
      bubbles: true,
    },
  },
  {
    id: 'mojito',
    name: 'Mojito',
    origin: { country: 'CU', place: 'Havana' },
    category: 'Highballs',
    description: 'Rum, lime, sugar and mint over crushed ice, topped with soda. Very refreshing.',
    glass: 'highball',
    ice: 'crushed',
    method: 'Muddled',
    ingredients: [
      { id: 'white-rum', amount: '2 oz' },
      { id: 'lime-juice', amount: '1 oz' },
      { id: 'simple-syrup', amount: '¾ oz', note: 'or 2 tsp sugar' },
      { id: 'mint', amount: '8–10 leaves' },
      { id: 'soda-water', amount: 'top (~2 oz)' },
    ],
    garnish: [
      { type: 'mint-sprig', name: 'Mint sprig' },
      { type: 'lime-wheel', name: 'Lime wheel' },
    ],
    steps: [
      'In a highball glass, gently muddle the mint leaves with the simple syrup. Press, don\'t shred.',
      'Add the lime juice and rum.',
      'Fill the glass with crushed ice and stir to mix.',
      'Top with soda water and add a little more crushed ice.',
      'Slap a mint sprig between your palms to release its aroma, and garnish with it and a lime wheel.',
    ],
    visual: {
      fill: 0.85,
      layers: [
        { label: 'Muddled mint, lime & sugar', ids: ['mint', 'lime-juice', 'simple-syrup'], color: '#8fc160', portion: 0.18, opacity: 0.85 },
        { label: 'Rum & soda water', ids: ['white-rum', 'soda-water'], color: '#e8f2d6', portion: 0.82, opacity: 0.4 },
      ],
      bubbles: true,
    },
  },
  {
    id: 'moscow-mule',
    name: 'Moscow Mule',
    origin: { country: 'US', region: 'CA', place: 'Los Angeles' },
    category: 'Highballs',
    description: 'Vodka, spicy ginger beer and lime, served in an ice-cold copper mug.',
    glass: 'copper-mug',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'vodka', amount: '2 oz' },
      { id: 'lime-juice', amount: '½ oz' },
      { id: 'ginger-beer', amount: '4 oz' },
    ],
    garnish: [
      { type: 'lime-wedge', name: 'Lime wedge' },
      { type: 'mint-sprig', name: 'Mint sprig (optional)' },
    ],
    steps: [
      'Fill a copper mug with ice.',
      'Add the vodka and lime juice.',
      'Top with ginger beer and stir gently.',
      'Garnish with a lime wedge and a sprig of mint.',
    ],
    visual: {
      fill: 0.85,
      layers: [{ label: 'Vodka, lime & ginger beer', ids: ['vodka', 'lime-juice', 'ginger-beer'], color: '#e6d7a2', portion: 1, opacity: 0.75 }],
      bubbles: true,
    },
  },
  {
    id: 'dark-n-stormy',
    name: "Dark 'n' Stormy",
    origin: { country: 'BM' },
    category: 'Highballs',
    description: 'Ginger beer with a float of dark rum: the dark cloud layer over a pale base is the whole point.',
    glass: 'highball',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'dark-rum', amount: '2 oz' },
      { id: 'ginger-beer', amount: '4 oz' },
      { id: 'lime-juice', amount: '½ oz', optional: true },
    ],
    garnish: [{ type: 'lime-wedge', name: 'Lime wedge' }],
    steps: [
      'Fill a highball glass with ice.',
      'Add the ginger beer (and lime juice, if using).',
      'Slowly float the dark rum on top by pouring it over the back of a spoon.',
      'Garnish with a lime wedge. Serve unstirred so the layers stay visible.',
    ],
    visual: {
      fill: 0.88,
      layers: [
        { label: 'Ginger beer & lime', ids: ['ginger-beer', 'lime-juice'], color: '#e9d99c', portion: 0.68, opacity: 0.7 },
        { label: 'Dark rum float', ids: ['dark-rum'], color: '#5a2a0e', portion: 0.32, opacity: 0.92 },
      ],
      bubbles: true,
    },
  },
  {
    id: 'cuba-libre',
    name: 'Cuba Libre',
    origin: { country: 'CU', place: 'Havana' },
    category: 'Highballs',
    description: 'A rum and Coke with lime, which does more than you would expect.',
    glass: 'highball',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'white-rum', amount: '2 oz', alt: ['aged-rum'] },
      { id: 'cola', amount: '4 oz' },
      { id: 'lime-juice', amount: '½ oz' },
    ],
    garnish: [{ type: 'lime-wedge', name: 'Lime wedge' }],
    steps: [
      'Fill a highball glass with ice.',
      'Squeeze in the lime juice and add the rum.',
      'Top with cola and stir gently.',
      'Garnish with a lime wedge.',
    ],
    visual: {
      fill: 0.86,
      layers: [{ label: 'Rum, cola & lime', ids: ['white-rum', 'cola', 'lime-juice'], color: '#3a190b', portion: 1, opacity: 0.9 }],
      bubbles: true,
    },
  },
  {
    id: 'paloma',
    name: 'Paloma',
    origin: { country: 'MX' },
    category: 'Highballs',
    description: "Tequila and grapefruit soda with lime. Mexico's favorite tequila highball.",
    glass: 'highball',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'tequila', amount: '2 oz' },
      { id: 'lime-juice', amount: '½ oz' },
      { id: 'grapefruit-soda', amount: '4 oz' },
      { id: 'salt', amount: 'pinch', optional: true },
    ],
    garnish: [
      { type: 'salt-rim', name: 'Salt rim (optional)' },
      { type: 'lime-wheel', name: 'Lime wheel' },
    ],
    steps: [
      'Optionally rim a highball glass with salt.',
      'Fill with ice, then add tequila, lime juice and a pinch of salt.',
      'Top with grapefruit soda and stir gently.',
      'Garnish with a lime wheel.',
    ],
    visual: {
      fill: 0.86,
      layers: [{ label: 'Tequila, lime & grapefruit soda', ids: ['tequila', 'lime-juice', 'grapefruit-soda'], color: '#f4b3a2', portion: 1, opacity: 0.6 }],
      bubbles: true,
    },
  },
  {
    id: 'bloody-mary',
    name: 'Bloody Mary',
    origin: { country: 'FR', place: 'Paris', note: "Harry's New York Bar; later reworked at the St. Regis in New York." },
    category: 'Highballs',
    description: 'Vodka and spiced tomato juice. The classic brunch drink, and every bartender has a house version.',
    glass: 'pint',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'vodka', amount: '2 oz' },
      { id: 'tomato-juice', amount: '4 oz' },
      { id: 'lemon-juice', amount: '½ oz' },
      { id: 'worcestershire', amount: '3 dashes' },
      { id: 'hot-sauce', amount: '2 dashes', optional: true },
      { id: 'black-pepper', amount: 'pinch', optional: true },
      { id: 'salt', amount: 'pinch', optional: true, note: 'celery salt is ideal' },
    ],
    garnish: [
      { type: 'celery', name: 'Celery stalk' },
      { type: 'lemon-wedge', name: 'Lemon wedge' },
    ],
    steps: [
      'Fill a pint glass with ice.',
      'Add vodka, tomato juice, lemon juice, Worcestershire, hot sauce, salt and pepper.',
      "\"Roll\" the drink: pour it back and forth into another glass a few times to mix without making it foamy.",
      'Pour back into the ice-filled glass.',
      'Garnish with a celery stalk and a lemon wedge.',
    ],
    visual: {
      fill: 0.88,
      layers: [{ label: 'Vodka, tomato & spices', ids: ['vodka', 'tomato-juice', 'lemon-juice', 'worcestershire', 'hot-sauce', 'black-pepper', 'salt'], color: '#b0231a', portion: 1, opacity: 0.95 }],
    },
  },
  {
    id: 'mint-julep',
    name: 'Mint Julep',
    origin: { country: 'US', region: 'KY', note: 'The official drink of the Kentucky Derby.' },
    category: 'Spirit-Forward',
    description: 'Bourbon, sugar and mint over a mound of crushed ice in a frosty silver cup. The Kentucky Derby drink.',
    glass: 'julep-cup',
    ice: 'crushed',
    method: 'Muddled',
    ingredients: [
      { id: 'bourbon', amount: '2½ oz' },
      { id: 'simple-syrup', amount: '½ oz' },
      { id: 'mint', amount: '8 leaves' },
    ],
    garnish: [{ type: 'mint-sprig', name: 'Big mint bouquet' }],
    steps: [
      'Gently muddle the mint leaves with the simple syrup in a julep cup.',
      'Add the bourbon and pack the cup with crushed ice.',
      'Stir until the outside of the cup frosts over.',
      'Top with more crushed ice and mound it above the rim.',
      'Garnish with a generous bouquet of mint and serve with a short straw.',
    ],
    visual: {
      fill: 0.8,
      layers: [{ label: 'Bourbon, mint & syrup', ids: ['bourbon', 'simple-syrup', 'mint'], color: '#b98a3a', portion: 1, opacity: 0.8 }],
    },
  },
  {
    id: 'caipirinha',
    name: 'Caipirinha',
    origin: { country: 'BR' },
    category: 'Sours',
    description: "Brazil's national cocktail: cachaça with lime chunks muddled with sugar.",
    glass: 'rocks',
    ice: 'crushed',
    method: 'Muddled',
    ingredients: [
      { id: 'cachaca', amount: '2 oz' },
      { id: 'lime', amount: '½ lime', note: 'cut into wedges' },
      { id: 'sugar', amount: '2 tsp', alt: ['simple-syrup'] },
    ],
    garnish: [{ type: 'lime-wedge', name: 'Lime wedge' }],
    steps: [
      'Cut half a lime into 4 wedges and place them in a rocks glass.',
      'Add the sugar and muddle firmly to release the juice and the oils from the peel.',
      'Fill the glass with crushed ice and pour in the cachaça.',
      'Stir well to dissolve the sugar and serve with the lime still in the glass.',
    ],
    visual: {
      fill: 0.8,
      layers: [
        { label: 'Muddled lime & sugar', ids: ['lime', 'sugar'], color: '#b6d468', portion: 0.25, opacity: 0.9 },
        { label: 'Cachaça', ids: ['cachaca'], color: '#eef2d8', portion: 0.75, opacity: 0.4 },
      ],
    },
  },

  // ───────────── Tiki & tropical ─────────────
  {
    id: 'pina-colada',
    name: 'Piña Colada',
    origin: { country: 'PR', place: 'San Juan' },
    category: 'Tiki & Tropical',
    description: 'Rum, coconut and pineapple blended until creamy. A whole beach holiday in a glass.',
    glass: 'hurricane',
    ice: 'none',
    method: 'Blended',
    ingredients: [
      { id: 'white-rum', amount: '2 oz', alt: ['aged-rum'] },
      { id: 'coconut-cream', amount: '1½ oz' },
      { id: 'pineapple-juice', amount: '1½ oz' },
      { id: 'lime-juice', amount: '½ oz', optional: true },
    ],
    garnish: [
      { type: 'pineapple-wedge', name: 'Pineapple wedge' },
      { type: 'cherry', name: 'Cocktail cherry' },
      { type: 'umbrella', name: 'Cocktail umbrella' },
    ],
    steps: [
      'Add rum, cream of coconut, pineapple juice and lime to a blender.',
      'Add about 1 cup of ice and blend until smooth.',
      'Pour into a hurricane glass.',
      'Garnish with a pineapple wedge, a cherry and an umbrella.',
    ],
    visual: {
      fill: 0.9,
      layers: [{ label: 'Rum, coconut & pineapple (blended)', ids: ['white-rum', 'coconut-cream', 'pineapple-juice', 'lime-juice'], color: '#f1deaa', portion: 1, opacity: 1 }],
    },
  },
  {
    id: 'mai-tai',
    name: 'Mai Tai',
    origin: { country: 'US', region: 'CA', place: 'Oakland', note: "Trader Vic's, 1944 (Don the Beachcomber in LA also claimed it)." },
    category: 'Tiki & Tropical',
    description: 'Aged rum, lime, orange liqueur and orgeat. The best-known tiki classic, nutty and strong.',
    glass: 'rocks',
    ice: 'crushed',
    method: 'Shaken',
    ingredients: [
      { id: 'aged-rum', amount: '2 oz' },
      { id: 'lime-juice', amount: '¾ oz' },
      { id: 'triple-sec', amount: '½ oz', note: 'orange curaçao ideally' },
      { id: 'orgeat', amount: '½ oz' },
      { id: 'dark-rum', amount: '½ oz float', optional: true },
    ],
    garnish: [
      { type: 'mint-sprig', name: 'Mint sprig' },
      { type: 'lime-wedge', name: 'Spent lime shell' },
    ],
    steps: [
      'Add aged rum, lime juice, orange liqueur and orgeat to a shaker with crushed ice.',
      'Shake briefly, about 5 seconds.',
      'Pour everything, ice included, into a rocks glass and top with more crushed ice.',
      'Float the dark rum on top if you like.',
      'Garnish with a big mint sprig and a spent lime shell.',
    ],
    visual: {
      fill: 0.82,
      layers: [
        { label: 'Aged rum, lime, orange liqueur & orgeat', ids: ['aged-rum', 'lime-juice', 'triple-sec', 'orgeat'], color: '#d8963f', portion: 0.82, opacity: 0.8 },
        { label: 'Dark rum float', ids: ['dark-rum'], color: '#5d2b10', portion: 0.18, opacity: 0.9 },
      ],
    },
  },

  // ───────────── Sparkling ─────────────
  {
    id: 'aperol-spritz',
    name: 'Aperol Spritz',
    origin: { country: 'IT', place: 'Veneto' },
    category: 'Sparkling',
    description: 'Prosecco, Aperol and a splash of soda. Bittersweet, bright orange and low in alcohol.',
    glass: 'wine',
    ice: 'cubes',
    method: 'Built',
    ingredients: [
      { id: 'prosecco', amount: '3 oz', alt: ['champagne'] },
      { id: 'aperol', amount: '2 oz' },
      { id: 'soda-water', amount: '1 oz' },
    ],
    garnish: [{ type: 'orange-wheel', name: 'Orange slice' }],
    steps: [
      'Fill a large wine glass with ice.',
      'Add the prosecco, then the Aperol, then the soda water (the 3-2-1 ratio).',
      'Stir gently once.',
      'Garnish with an orange slice.',
    ],
    visual: {
      fill: 0.75,
      layers: [{ label: 'Aperol, prosecco & soda', ids: ['aperol', 'prosecco', 'soda-water'], color: '#f2561c', portion: 1, opacity: 0.8 }],
      bubbles: true,
    },
  },
  {
    id: 'champagne',
    name: 'Glass of Champagne',
    origin: { country: 'FR', place: 'Champagne' },
    category: 'Sparkling',
    description: 'Champagne or any good sparkling wine, served well chilled in a flute.',
    glass: 'flute',
    ice: 'none',
    method: 'Poured',
    ingredients: [{ id: 'champagne', amount: '5 oz', alt: ['prosecco'] }],
    garnish: [],
    steps: [
      'Chill the bottle to about 45°F / 7°C.',
      'Open it gently: hold the cork and twist the bottle, not the cork.',
      'Tilt the flute and pour slowly down the side to keep the bubbles.',
      'Fill about two-thirds full.',
    ],
    visual: {
      fill: 0.72,
      layers: [{ label: 'Champagne', ids: ['champagne'], color: '#f4e7a6', portion: 1, opacity: 0.55 }],
      bubbles: true,
    },
  },

  // ───────────── Neat & simple ─────────────
  {
    id: 'whisky-neat',
    name: 'Whisky, Neat',
    origin: { country: 'GB', place: 'Scotland' },
    category: 'Neat & Simple',
    description: 'A measure of good Scotch in a nosing glass, with an optional drop of water to open up the aroma.',
    glass: 'glencairn',
    ice: 'none',
    method: 'Poured',
    ingredients: [{ id: 'scotch', amount: '1½–2 oz', alt: ['bourbon', 'rye'] }],
    garnish: [],
    steps: [
      'Pour the whisky into a Glencairn or other tulip-shaped glass.',
      'Let it rest for a minute, then swirl and nose it gently.',
      'Optionally add a few drops of water to bring out the aromas.',
      'Sip slowly.',
    ],
    visual: {
      fill: 0.32,
      layers: [{ label: 'Scotch whisky', ids: ['scotch'], color: '#c27a24', portion: 1, opacity: 0.78 }],
    },
  },
  {
    id: 'red-wine',
    name: 'Glass of Red Wine',
    category: 'Neat & Simple',
    description: 'A glass of red, poured to the widest part of the bowl so it has room to breathe.',
    glass: 'wine',
    ice: 'none',
    method: 'Poured',
    ingredients: [{ id: 'red-wine', amount: '5 oz' }],
    garnish: [],
    steps: [
      'Serve red wine slightly below room temperature, about 60–65°F / 16–18°C.',
      'Pour to the widest part of the bowl, roughly one-third full.',
      'Swirl gently to aerate before sipping.',
    ],
    visual: {
      fill: 0.38,
      layers: [{ label: 'Red wine', ids: ['red-wine'], color: '#5e0b1c', portion: 1, opacity: 0.92 }],
    },
  },
  {
    id: 'lager',
    name: 'Pint of Lager',
    origin: { country: 'DE', note: 'Lager brewing comes from Bavaria; Pilsner from Plzeň, Czechia.' },
    category: 'Neat & Simple',
    description: 'Crisp, cold lager with a proper two-finger head of foam.',
    glass: 'pint',
    ice: 'none',
    method: 'Poured',
    ingredients: [{ id: 'lager', amount: '16 oz' }],
    garnish: [],
    steps: [
      'Start with a clean, cold pint glass.',
      'Hold it at 45° and pour down the side.',
      'Straighten the glass halfway through to build a head.',
      'Finish with about an inch of foam on top.',
    ],
    visual: {
      fill: 0.95,
      layers: [
        { label: 'Lager', ids: ['lager'], color: '#e8b230', portion: 0.86, opacity: 0.78 },
        { label: 'Foam head', ids: ['lager'], color: '#fbf6e9', portion: 0.14, opacity: 1 },
      ],
      bubbles: true,
    },
  },
  {
    id: 'tequila-shot',
    name: 'Tequila Shot',
    origin: { country: 'MX', place: 'Jalisco' },
    category: 'Neat & Simple',
    description: 'Lick the salt, take the shot, bite the lime.',
    glass: 'shot',
    ice: 'none',
    method: 'Poured',
    ingredients: [
      { id: 'tequila', amount: '1½ oz' },
      { id: 'salt', amount: 'pinch', optional: true },
      { id: 'lime', amount: '1 wedge', optional: true },
    ],
    garnish: [
      { type: 'salt-rim', name: 'Salt' },
      { type: 'lime-wedge', name: 'Lime wedge' },
    ],
    steps: [
      'Pour the tequila into a shot glass.',
      'Lick the back of your hand between thumb and forefinger and sprinkle salt on it.',
      'Lick the salt, take the shot, then bite the lime wedge.',
    ],
    visual: {
      fill: 0.85,
      layers: [{ label: 'Tequila blanco', ids: ['tequila'], color: '#f3f1e2', portion: 1, opacity: 0.35 }],
    },
  },
  ...CLASSIC_DRINKS,
  ...INDIAN_DRINKS,
];

export const DRINK_BY_ID: Record<string, Drink> = Object.fromEntries(DRINKS.map((d) => [d.id, d]));

export const GLASS_TYPES = Object.keys(GLASS_NAMES) as GlassType[];
export const ICE_TYPES = Object.keys(ICE_NAMES) as IceType[];
export const METHODS: Drink['method'][] = ['Stirred', 'Shaken', 'Built', 'Muddled', 'Blended', 'Poured'];
export const GARNISH_TYPES: GarnishType[] = [
  'orange-peel',
  'lemon-twist',
  'orange-wheel',
  'lime-wheel',
  'lemon-wheel',
  'lime-wedge',
  'lemon-wedge',
  'pineapple-wedge',
  'cherry',
  'olive',
  'mint-sprig',
  'salt-rim',
  'sugar-rim',
  'umbrella',
  'coffee-beans',
  'celery',
  'bitters-drops',
  'green-chilli',
  'cinnamon-stick',
];

export const CATEGORIES: Category[] = ['Spirit-Forward', 'Sours', 'Highballs', 'Tiki & Tropical', 'Sparkling', 'Neat & Simple'];
