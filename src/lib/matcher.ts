import { DRINKS, type Drink, type DrinkIngredient } from '../data/drinks';
import { INGREDIENT_BY_ID, INGREDIENTS } from '../data/ingredients';

/** Map free text (name or alias) to a catalog id, if any. */
export function normalizeIngredient(text: string): string | null {
  const q = text.trim().toLowerCase();
  if (!q) return null;
  if (INGREDIENT_BY_ID[q]) return q;
  for (const ing of INGREDIENTS) {
    if (ing.name.toLowerCase() === q || ing.aliases?.some((a) => a === q)) return ing.id;
  }
  return null;
}

/** Is a single recipe requirement covered by what's in the pantry? */
export function hasIngredient(req: DrinkIngredient, pantry: Set<string>): boolean {
  const options = [req.id, ...(req.alt ?? [])];
  return options.some((id) => {
    if (pantry.has(id)) return true;
    const subs = INGREDIENT_BY_ID[id]?.satisfiedBy ?? [];
    return subs.some((s) => pantry.has(s));
  });
}

export interface DrinkMatch {
  drink: Drink;
  /** Required ingredients you don't have. */
  missing: DrinkIngredient[];
  /** Optional ingredients you don't have (never block a match). */
  missingOptional: DrinkIngredient[];
}

export function matchDrinks(pantryIds: string[], drinks: Drink[] = DRINKS): DrinkMatch[] {
  const pantry = new Set(pantryIds);
  return drinks
    .map((drink) => {
      const missing: DrinkIngredient[] = [];
      const missingOptional: DrinkIngredient[] = [];
      for (const ing of drink.ingredients) {
        if (hasIngredient(ing, pantry)) continue;
        (ing.optional ? missingOptional : missing).push(ing);
      }
      return { drink, missing, missingOptional };
    })
    .sort((a, b) => a.missing.length - b.missing.length || a.drink.name.localeCompare(b.drink.name));
}

export interface PantryResults {
  canMake: DrinkMatch[];
  missingOne: DrinkMatch[];
  missingTwo: DrinkMatch[];
}

export function groupMatches(pantryIds: string[], drinks: Drink[] = DRINKS): PantryResults {
  const all = matchDrinks(pantryIds, drinks);
  return {
    canMake: all.filter((m) => m.missing.length === 0),
    missingOne: all.filter((m) => m.missing.length === 1),
    missingTwo: all.filter((m) => m.missing.length === 2),
  };
}
