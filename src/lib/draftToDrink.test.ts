import { describe, expect, it } from 'vitest';
import { draftToDrink, drinkToDraft, emptyDraft } from './draftToDrink';
import { DraftSchema, type Draft } from './draftSchema';
import { ingredientName, registerCustomIngredients } from '../data/ingredients';
import { matchDrinks } from './matcher';

const base: Draft = {
  name: 'Smoky Paloma',
  description: 'A paloma with mezcal.',
  category: 'Highballs',
  glass: 'highball',
  ice: 'cubes',
  method: 'Built',
  ingredients: [
    { name: 'Mezcal', amount: '2 oz', catalogId: null, optional: false },
    { name: 'Lime juice', amount: '½ oz', catalogId: 'lime-juice', optional: false },
    { name: 'Grapefruit soda', amount: 'top', catalogId: null, optional: false },
  ],
  garnish: [{ type: 'lime-wheel', name: 'Lime wheel' }],
  steps: ['Build over ice.', 'Top with soda.'],
  visual: {
    fill: 0.85,
    layers: [{ label: 'Paloma', color: '#f2c9b8', portion: 1, opacity: 0.7, ingredientNames: ['Mezcal', 'Lime juice', 'Grapefruit soda'] }],
    bubbles: true,
  },
  origin: { country: 'mx', region: null, place: 'Oaxaca' },
  confidence: 'medium',
  notes: '',
};

describe('draftToDrink', () => {
  it('maps catalog ingredients, aliases and custom ones', () => {
    const { drink, customNames } = draftToDrink(base);
    expect(drink.ingredients.map((i) => i.id)).toEqual(['x:mezcal', 'lime-juice', 'grapefruit-soda']);
    expect(customNames).toEqual([{ id: 'x:mezcal', name: 'Mezcal' }]);
    expect(drink.visual.layers[0].ids).toEqual(['x:mezcal', 'lime-juice', 'grapefruit-soda']);
    expect(drink.origin).toEqual({ country: 'MX', place: 'Oaxaca' });
    expect(drink.source?.kind).toBe('user');
    expect(drink.id).toMatch(/^u-smoky-paloma-[a-z0-9]{1,4}$/);
  });

  it('repairs out-of-range values instead of failing', () => {
    const { drink } = draftToDrink({
      ...base,
      glass: 'tiki-mug',
      ice: 'glacier',
      garnish: [{ type: 'flower', name: 'Orchid' }],
      visual: { fill: 3, layers: [], bubbles: false },
      origin: { country: 'US', region: 'Cali', place: null },
    });
    expect(drink.glass).toBe('rocks');
    expect(drink.ice).toBe('cubes');
    expect(drink.garnish).toEqual([]);
    expect(drink.visual.fill).toBe(0.95);
    expect(drink.visual.layers).toHaveLength(1);
    expect(drink.origin).toEqual({ country: 'US' });
  });

  it('round-trips through drinkToDraft for editing', () => {
    const { drink, customNames } = draftToDrink(base);
    registerCustomIngredients(customNames);
    const again = draftToDrink(drinkToDraft(drink, ingredientName), { id: drink.id }).drink;
    expect(again.ingredients).toEqual(drink.ingredients);
    expect(again.visual.layers[0].ids).toEqual(drink.visual.layers[0].ids);
    expect(again.id).toBe(drink.id);
  });

  it('produces drafts that pass the schema', () => {
    expect(DraftSchema.safeParse(emptyDraft('Test')).success).toBe(true);
    expect(DraftSchema.safeParse(base).success).toBe(true);
  });
});

describe('custom ingredients in the pantry', () => {
  it('a user drink with an off-catalog ingredient matches once you have it', () => {
    const { drink, customNames } = draftToDrink(base);
    registerCustomIngredients(customNames);
    expect(ingredientName('x:mezcal')).toBe('Mezcal');
    const without = matchDrinks(['lime-juice', 'grapefruit-soda'], [drink])[0];
    expect(without.missing.map((i) => i.id)).toEqual(['x:mezcal']);
    const withIt = matchDrinks(['lime-juice', 'grapefruit-soda', 'x:mezcal'], [drink])[0];
    expect(withIt.missing).toEqual([]);
  });
});
