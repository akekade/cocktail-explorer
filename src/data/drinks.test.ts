import { describe, expect, it } from 'vitest';
import { DRINKS } from './drinks';
import { INGREDIENT_BY_ID, INGREDIENTS } from './ingredients';

describe('built-in drinks', () => {
  it('have unique ids and names', () => {
    expect(new Set(DRINKS.map((d) => d.id)).size).toBe(DRINKS.length);
    expect(new Set(DRINKS.map((d) => d.name.toLowerCase())).size).toBe(DRINKS.length);
  });

  it('have a catalog with unique ingredient ids', () => {
    expect(new Set(INGREDIENTS.map((i) => i.id)).size).toBe(INGREDIENTS.length);
  });

  it('only use catalog ingredients, with no repeats per recipe', () => {
    for (const d of DRINKS) {
      const ids = d.ingredients.map((i) => i.id);
      expect(new Set(ids).size, d.id).toBe(ids.length);
      for (const i of d.ingredients) for (const id of [i.id, ...(i.alt ?? [])]) expect(INGREDIENT_BY_ID[id], `${d.id}: ${id}`).toBeDefined();
    }
  });

  it('draw layers only from the recipe and with valid colors', () => {
    for (const d of DRINKS) {
      const used = new Set(d.ingredients.flatMap((i) => [i.id, ...(i.alt ?? [])]));
      expect(d.visual.layers.length, d.id).toBeGreaterThan(0);
      for (const l of d.visual.layers) {
        expect(l.color, d.id).toMatch(/^#[0-9a-f]{6}$/i);
        for (const id of l.ids) expect(used.has(id), `${d.id} layer uses ${id}`).toBe(true);
      }
    }
  });
});
