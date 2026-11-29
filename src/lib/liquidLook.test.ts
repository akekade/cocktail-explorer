import { describe, expect, it } from 'vitest';
import { DRINK_BY_ID } from '../data/drinks';
import { amountOz, layerTurbidity } from './liquidLook';

const t = (id: string, layer = 0) => layerTurbidity(DRINK_BY_ID[id], DRINK_BY_ID[id].visual.layers[layer]);

describe('amountOz', () => {
  it('reads common recipe amounts', () => {
    expect(amountOz('1½ oz')).toBe(1.5);
    expect(amountOz('¾ oz')).toBe(0.75);
    expect(amountOz('2 oz + ¼ oz')).toBe(2);
    expect(amountOz('1 bottle (12 oz)')).toBe(12);
    expect(amountOz('45 ml')).toBe(1.5);
    expect(amountOz('2 dashes')).toBeLessThan(0.1);
    expect(amountOz('to top')).toBe(3);
  });
});

describe('layerTurbidity', () => {
  it('keeps stirred spirit drinks and highballs clear, however dark', () => {
    for (const id of ['old-fashioned', 'negroni', 'manhattan', 'martini', 'gin-tonic', 'black-russian', 'champagne']) expect(t(id), id).toBeLessThan(0.05);
  });
  it('makes citrus sours hazy but see-through', () => {
    for (const id of ['margarita', 'daiquiri', 'gimlet']) {
      expect(t(id), id).toBeGreaterThan(0.15);
      expect(t(id), id).toBeLessThan(0.55);
    }
  });
  it('makes juice, tomato and cream drinks nearly opaque', () => {
    for (const id of ['screwdriver', 'bloody-mary', 'pina-colada', 'brandy-alexander']) expect(t(id), id).toBeGreaterThan(0.8);
  });
  it('treats foam and cream floats as opaque', () => {
    expect(t('whiskey-sour', 1)).toBeGreaterThan(0.9);
    expect(t('irish-coffee', 1)).toBeGreaterThan(0.9);
  });
});
