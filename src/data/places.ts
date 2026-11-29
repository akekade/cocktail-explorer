/**
 * Lookup tables between the codes drinks use (ISO alpha-2, US postal) and the ids in the map data
 * (world-atlas uses zero-padded ISO 3166-1 numeric ids; us-atlas uses two-digit state FIPS codes).
 * Only countries that appear in the drink data need to be listed; the map labels the rest from the atlas.
 */

export interface CountryInfo {
  name: string;
  /** world-atlas feature id. */
  numeric: string;
}

export const COUNTRIES: Record<string, CountryInfo> = {
  AR: { name: 'Argentina', numeric: '032' },
  AT: { name: 'Austria', numeric: '040' },
  BB: { name: 'Barbados', numeric: '052' },
  BE: { name: 'Belgium', numeric: '056' },
  BM: { name: 'Bermuda', numeric: '060' },
  BO: { name: 'Bolivia', numeric: '068' },
  BR: { name: 'Brazil', numeric: '076' },
  BS: { name: 'Bahamas', numeric: '044' },
  CA: { name: 'Canada', numeric: '124' },
  CL: { name: 'Chile', numeric: '152' },
  CN: { name: 'China', numeric: '156' },
  CO: { name: 'Colombia', numeric: '170' },
  CR: { name: 'Costa Rica', numeric: '188' },
  CU: { name: 'Cuba', numeric: '192' },
  CZ: { name: 'Czechia', numeric: '203' },
  DE: { name: 'Germany', numeric: '276' },
  DO: { name: 'Dominican Republic', numeric: '214' },
  EC: { name: 'Ecuador', numeric: '218' },
  ES: { name: 'Spain', numeric: '724' },
  FI: { name: 'Finland', numeric: '246' },
  FR: { name: 'France', numeric: '250' },
  GB: { name: 'United Kingdom', numeric: '826' },
  GR: { name: 'Greece', numeric: '300' },
  HU: { name: 'Hungary', numeric: '348' },
  IE: { name: 'Ireland', numeric: '372' },
  IN: { name: 'India', numeric: '356' },
  IS: { name: 'Iceland', numeric: '352' },
  IT: { name: 'Italy', numeric: '380' },
  JM: { name: 'Jamaica', numeric: '388' },
  JP: { name: 'Japan', numeric: '392' },
  KE: { name: 'Kenya', numeric: '404' },
  KR: { name: 'South Korea', numeric: '410' },
  LB: { name: 'Lebanon', numeric: '422' },
  MX: { name: 'Mexico', numeric: '484' },
  NI: { name: 'Nicaragua', numeric: '558' },
  NL: { name: 'Netherlands', numeric: '528' },
  PE: { name: 'Peru', numeric: '604' },
  PL: { name: 'Poland', numeric: '616' },
  PR: { name: 'Puerto Rico', numeric: '630' },
  PT: { name: 'Portugal', numeric: '620' },
  SE: { name: 'Sweden', numeric: '752' },
  SG: { name: 'Singapore', numeric: '702' },
  TR: { name: 'Turkey', numeric: '792' },
  TT: { name: 'Trinidad and Tobago', numeric: '780' },
  US: { name: 'United States', numeric: '840' },
  UY: { name: 'Uruguay', numeric: '858' },
  ZA: { name: 'South Africa', numeric: '710' },
};

export const COUNTRY_BY_NUMERIC: Record<string, string> = Object.fromEntries(
  Object.entries(COUNTRIES).map(([code, c]) => [c.numeric, code]),
);

export interface StateInfo {
  name: string;
  /** us-atlas feature id. */
  fips: string;
}

export const US_STATES: Record<string, StateInfo> = {
  AL: { name: 'Alabama', fips: '01' },
  AK: { name: 'Alaska', fips: '02' },
  AZ: { name: 'Arizona', fips: '04' },
  AR: { name: 'Arkansas', fips: '05' },
  CA: { name: 'California', fips: '06' },
  CO: { name: 'Colorado', fips: '08' },
  CT: { name: 'Connecticut', fips: '09' },
  DE: { name: 'Delaware', fips: '10' },
  DC: { name: 'District of Columbia', fips: '11' },
  FL: { name: 'Florida', fips: '12' },
  GA: { name: 'Georgia', fips: '13' },
  HI: { name: 'Hawaii', fips: '15' },
  ID: { name: 'Idaho', fips: '16' },
  IL: { name: 'Illinois', fips: '17' },
  IN: { name: 'Indiana', fips: '18' },
  IA: { name: 'Iowa', fips: '19' },
  KS: { name: 'Kansas', fips: '20' },
  KY: { name: 'Kentucky', fips: '21' },
  LA: { name: 'Louisiana', fips: '22' },
  ME: { name: 'Maine', fips: '23' },
  MD: { name: 'Maryland', fips: '24' },
  MA: { name: 'Massachusetts', fips: '25' },
  MI: { name: 'Michigan', fips: '26' },
  MN: { name: 'Minnesota', fips: '27' },
  MS: { name: 'Mississippi', fips: '28' },
  MO: { name: 'Missouri', fips: '29' },
  MT: { name: 'Montana', fips: '30' },
  NE: { name: 'Nebraska', fips: '31' },
  NV: { name: 'Nevada', fips: '32' },
  NH: { name: 'New Hampshire', fips: '33' },
  NJ: { name: 'New Jersey', fips: '34' },
  NM: { name: 'New Mexico', fips: '35' },
  NY: { name: 'New York', fips: '36' },
  NC: { name: 'North Carolina', fips: '37' },
  ND: { name: 'North Dakota', fips: '38' },
  OH: { name: 'Ohio', fips: '39' },
  OK: { name: 'Oklahoma', fips: '40' },
  OR: { name: 'Oregon', fips: '41' },
  PA: { name: 'Pennsylvania', fips: '42' },
  RI: { name: 'Rhode Island', fips: '44' },
  SC: { name: 'South Carolina', fips: '45' },
  SD: { name: 'South Dakota', fips: '46' },
  TN: { name: 'Tennessee', fips: '47' },
  TX: { name: 'Texas', fips: '48' },
  UT: { name: 'Utah', fips: '49' },
  VT: { name: 'Vermont', fips: '50' },
  VA: { name: 'Virginia', fips: '51' },
  WA: { name: 'Washington', fips: '53' },
  WV: { name: 'West Virginia', fips: '54' },
  WI: { name: 'Wisconsin', fips: '55' },
  WY: { name: 'Wyoming', fips: '56' },
};

export const STATE_BY_FIPS: Record<string, string> = Object.fromEntries(
  Object.entries(US_STATES).map(([code, s]) => [s.fips, code]),
);

/** A selected spot on the map. `country` is alpha-2 when known, else `n:<numeric>` for atlas-only countries. */
export interface Place {
  country: string;
  region?: string;
  /** Display name (needed for countries we have no table entry for). */
  name: string;
}

export function placeName(country: string, region?: string): string {
  if (region && country === 'US') return US_STATES[region]?.name ?? region;
  return COUNTRIES[country]?.name ?? country;
}

/** Hash form, e.g. "US-LA", "MX", "n:368". */
export function placeKey(p: { country: string; region?: string }): string {
  return p.region ? `${p.country}-${p.region}` : p.country;
}

export function parsePlaceKey(key: string): Place | null {
  const m = /^([A-Z]{2})(?:-([A-Z]{2}))?$/.exec(key);
  if (!m) return null;
  const [, country, region] = m;
  if (!COUNTRIES[country] || (region && (country !== 'US' || !US_STATES[region]))) return null;
  return { country, ...(region ? { region } : {}), name: placeName(country, region) };
}
