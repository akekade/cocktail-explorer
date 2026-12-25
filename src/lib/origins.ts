import type { Drink, Origin } from '../data/drinks';
import { FAMOUS_DRINKS, type FamousDrink } from '../data/famousDrinks';
import { placeName } from '../data/places';

/** Does this origin fall inside the place? Choosing a country includes all its regions. */
export function inPlace(origin: Origin | undefined, country: string, region?: string): boolean {
  if (!origin || origin.country !== country) return false;
  return !region || origin.region === region;
}

/** Every place name an origin goes by, for text search, e.g. "New Orleans, Louisiana, United States". */
export function originText(origin: Origin | undefined): string {
  if (!origin) return '';
  return [origin.place, origin.region && placeName(origin.country, origin.region), placeName(origin.country)].filter(Boolean).join(', ');
}

export function drinksForPlace(drinks: Drink[], country: string, region?: string): Drink[] {
  return drinks.filter((d) => inPlace(d.origin, country, region));
}

const normName = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|cocktail)\b/g, '')
    .trim();

/** Famous drinks from a place, minus any the library already has by that name. */
export function extrasForPlace(drinks: Drink[], country: string, region?: string, extras: FamousDrink[] = FAMOUS_DRINKS): FamousDrink[] {
  const have = new Set(drinks.map((d) => normName(d.name)));
  return extras.filter((x) => inPlace(x.origin, country, region) && !have.has(normName(x.name)));
}

export interface PlaceCount {
  library: number;
  extras: number;
}

/** Drink counts keyed by country code and by "US-XX" for states, used to shade the map. */
export function placeCounts(drinks: Drink[], extras: FamousDrink[] = FAMOUS_DRINKS): Record<string, PlaceCount> {
  const counts: Record<string, PlaceCount> = {};
  const bump = (key: string, field: keyof PlaceCount) => {
    counts[key] ??= { library: 0, extras: 0 };
    counts[key][field]++;
  };
  const tally = (o: Origin | undefined, field: keyof PlaceCount) => {
    if (!o) return;
    bump(o.country, field);
    if (o.region) bump(`${o.country}-${o.region}`, field);
  };
  drinks.forEach((d) => tally(d.origin, 'library'));
  const have = new Set(drinks.map((d) => normName(d.name)));
  extras.filter((x) => !have.has(normName(x.name))).forEach((x) => tally(x.origin, 'extras'));
  return counts;
}
