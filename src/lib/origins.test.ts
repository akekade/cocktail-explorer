import { describe, expect, it } from 'vitest';
import { DRINKS, type Drink } from '../data/drinks';
import { FAMOUS_DRINKS } from '../data/famousDrinks';
import { COUNTRIES, US_STATES, parsePlaceKey } from '../data/places';
import { drinksForPlace, extrasForPlace, originText, placeCounts } from './origins';

const ids = (ds: { id: string }[]) => ds.map((d) => d.id).sort();

describe('origin data', () => {
  it('only uses country and state codes the map knows about', () => {
    for (const o of [...DRINKS.map((d) => d.origin), ...FAMOUS_DRINKS.map((f) => f.origin)]) {
      if (!o) continue;
      expect(COUNTRIES[o.country], o.country).toBeDefined();
      if (o.region) {
        expect(o.country).toBe('US');
        expect(US_STATES[o.region], o.region).toBeDefined();
      }
    }
  });

  it('has no famous extra that duplicates a built-in recipe', () => {
    const builtIn = new Set(DRINKS.map((d) => d.name.toLowerCase()));
    expect(FAMOUS_DRINKS.filter((f) => builtIn.has(f.name.toLowerCase()))).toEqual([]);
  });
});

describe('drinksForPlace', () => {
  it('finds library drinks by country', () => {
    expect(ids(drinksForPlace(DRINKS, 'MX'))).toEqual(['margarita', 'michelada', 'paloma', 'tequila-shot']);
  });

  it('finds the Indian drinks', () => {
    const india = ids(drinksForPlace(DRINKS, 'IN'));
    expect(india).toHaveLength(11);
    expect(india).toEqual(expect.arrayContaining(['feni-limca', 'gin-tonic', 'old-monk-cola', 'patiala-peg']));
  });

  it('includes every state when the US is chosen', () => {
    const us = ids(drinksForPlace(DRINKS, 'US'));
    expect(us).toContain('old-fashioned'); // KY
    expect(us).toContain('mai-tai'); // CA
    expect(us).toContain('whiskey-sour'); // no state
  });

  it('narrows to one state', () => {
    expect(ids(drinksForPlace(DRINKS, 'US', 'KY'))).toEqual(['mint-julep', 'old-fashioned']);
  });
});

describe('extrasForPlace', () => {
  it('has no extras left for a state the library fully covers', () => {
    expect(extrasForPlace(DRINKS, 'US', 'LA')).toEqual([]);
    expect(drinksForPlace(DRINKS, 'US', 'LA').map((d) => d.name)).toContain('Sazerac');
  });

  it('lists famous drinks for a state', () => {
    expect(extrasForPlace(DRINKS, 'US', 'NY').map((x) => x.name)).toContain('Brooklyn');
  });

  it('drops an extra once the library has a drink with that name', () => {
    const added: Drink = { ...DRINKS[0], id: 'u-brooklyn', name: 'Brooklyn', origin: { country: 'US', region: 'NY' } };
    const names = extrasForPlace([...DRINKS, added], 'US', 'NY').map((x) => x.name);
    expect(names).not.toContain('Brooklyn');
    expect(names).toContain('Bronx');
  });
});

describe('originText', () => {
  it('names the place, state and country', () => {
    expect(originText({ country: 'IN', place: 'Goa' })).toBe('Goa, India');
    expect(originText({ country: 'US', region: 'LA', place: 'New Orleans' })).toBe('New Orleans, Louisiana, United States');
    expect(originText(undefined)).toBe('');
  });
});

describe('placeCounts', () => {
  it('counts library drinks and extras per country and per state', () => {
    const c = placeCounts(DRINKS);
    expect(c.MX.library).toBe(4);
    expect(c.MX.extras).toBeGreaterThan(0);
    expect(c['US-KY'].library).toBe(2);
    expect(c.US.library).toBeGreaterThanOrEqual(c['US-KY'].library + c['US-CA'].library);
    expect(c.JP.library).toBe(0);
  });
});

describe('parsePlaceKey', () => {
  it('parses countries and states, rejecting unknown codes', () => {
    expect(parsePlaceKey('US-LA')).toMatchObject({ country: 'US', region: 'LA', name: 'Louisiana' });
    expect(parsePlaceKey('MX')).toMatchObject({ country: 'MX', name: 'Mexico' });
    expect(parsePlaceKey('MX-LA')).toBeNull();
    expect(parsePlaceKey('ZZ')).toBeNull();
  });
});
