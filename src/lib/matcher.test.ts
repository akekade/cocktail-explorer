import { describe, expect, it } from 'vitest';
import { groupMatches, matchDrinks, normalizeIngredient } from './matcher';
import { DRINKS } from '../data/drinks';
import { INGREDIENT_BY_ID } from '../data/ingredients';

const names = (ms: { drink: { id: string } }[]) => ms.map((m) => m.drink.id);

describe('normalizeIngredient', () => {
  it('maps names and aliases to ids', () => {
    expect(normalizeIngredient('Bourbon')).toBe('bourbon');
    expect(normalizeIngredient('club soda')).toBe('soda-water');
    expect(normalizeIngredient('cointreau')).toBe('triple-sec');
    expect(normalizeIngredient('unicorn tears')).toBeNull();
  });
});

describe('matchDrinks', () => {
  it('makes an Old Fashioned from bourbon, sugar and bitters (sugar stands in for syrup)', () => {
    const r = groupMatches(['bourbon', 'sugar', 'angostura']);
    expect(names(r.canMake)).toContain('old-fashioned');
  });

  it('adding lemon juice unlocks the Whiskey Sour (egg white is optional)', () => {
    const r = groupMatches(['bourbon', 'sugar', 'angostura', 'lemon-juice']);
    expect(names(r.canMake)).toContain('whiskey-sour');
  });

  it('accepts alternatives (rye for bourbon)', () => {
    const r = groupMatches(['rye', 'simple-syrup', 'angostura']);
    expect(names(r.canMake)).toContain('old-fashioned');
  });

  it('whole fruit satisfies juice', () => {
    const r = groupMatches(['white-rum', 'lime', 'sugar']);
    expect(names(r.canMake)).toContain('daiquiri');
  });

  it('gin alone leaves the Negroni two ingredients short', () => {
    const r = groupMatches(['gin']);
    expect(names(r.missingTwo)).toContain('negroni');
    const negroni = matchDrinks(['gin']).find((m) => m.drink.id === 'negroni')!;
    expect(negroni.missing.map((i) => i.id).sort()).toEqual(['campari', 'sweet-vermouth']);
  });

  it('empty pantry makes nothing', () => {
    expect(groupMatches([]).canMake).toHaveLength(0);
  });
});

describe('data integrity', () => {
  it('every drink ingredient exists in the catalog', () => {
    for (const d of DRINKS) {
      for (const i of d.ingredients) {
        for (const id of [i.id, ...(i.alt ?? [])]) {
          expect(INGREDIENT_BY_ID[id], `${d.id} → ${id}`).toBeDefined();
        }
      }
      for (const l of d.visual.layers) for (const id of l.ids) expect(INGREDIENT_BY_ID[id], `${d.id} layer → ${id}`).toBeDefined();
    }
  });
});
