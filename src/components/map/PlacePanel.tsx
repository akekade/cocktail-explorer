import { useMemo } from 'react';
import { GLASS_NAMES, type Drink } from '../../data/drinks';
import type { FamousDrink } from '../../data/famousDrinks';
import { ingredientName } from '../../data/ingredients';
import { COUNTRIES, US_STATES, placeName, type Place } from '../../data/places';
import type { DrinkMatch } from '../../lib/matcher';
import { drinksForPlace, extrasForPlace, type PlaceCount } from '../../lib/origins';

interface Props {
  drinks: Drink[];
  counts: Record<string, PlaceCount>;
  place: Place | null;
  matches: Record<string, DrinkMatch> | null;
  photoUrl: (photoId: string | undefined) => string | undefined;
  onSelectPlace: (place: Place) => void;
  onOpenDrink: (id: string) => void;
  onAddFamous: (drink: FamousDrink) => void;
}

export function PlacePanel({ drinks, counts, place, matches, photoUrl, onSelectPlace, onOpenDrink, onAddFamous }: Props) {
  const known = place && !place.country.startsWith('n:');
  const library = useMemo(() => (known ? drinksForPlace(drinks, place.country, place.region) : []), [drinks, place, known]);
  const extras = useMemo(() => (known ? extrasForPlace(drinks, place.country, place.region) : []), [drinks, place, known]);

  // the "browse" list: every place that has something, best-stocked first
  const browse = useMemo(() => {
    const inUs = place?.country === 'US';
    return Object.entries(counts)
      .filter(([k]) => (inUs ? k.startsWith('US-') : !k.includes('-')))
      .map(([k, c]) => {
        const [country, region] = k.split('-');
        return { place: { country, ...(region ? { region } : {}), name: placeName(country, region) } as Place, c };
      })
      .filter(({ place: p }) => (p.region ? US_STATES[p.region] : COUNTRIES[p.country]))
      .sort((a, b) => b.c.library - a.c.library || b.c.extras - a.c.extras || a.place.name.localeCompare(b.place.name));
  }, [counts, place?.country]);

  return (
    <article className="place">
      {!place ? (
        <>
          <div className="recipe-cat">Drinks of the World</div>
          <h2>Where does your drink come from?</h2>
          <p className="recipe-desc">Click a country on the map to see its famous drinks. Click the United States to go state by state.</p>
        </>
      ) : (
        <>
          <div className="recipe-cat">{place.region ? 'United States' : place.country === 'US' ? 'All states' : 'Country'}</div>
          <h2>{place.name}</h2>

          {!known && <p className="recipe-desc">No drinks from here in the collection yet. Snap one next time you're there and add it.</p>}

          {known && (
            <>
              <h3>
                In your library <span className="count">{library.length}</span>
              </h3>
              {library.length === 0 ? (
                <p className="empty">Nothing from here in your library yet.</p>
              ) : (
                <ul className="list">
                  {library.map((d) => {
                    const m = matches?.[d.id];
                    const thumb = photoUrl(d.source?.photoId);
                    const top = d.visual.layers[d.visual.layers.length - 1];
                    return (
                      <li key={d.id}>
                        <button className="drink-row" onClick={() => onOpenDrink(d.id)}>
                          {thumb ? (
                            <img className="swatch photo" src={thumb} alt="" />
                          ) : (
                            <span className="swatch" style={{ background: `linear-gradient(180deg, ${top.color}, ${d.visual.layers[0].color})` }} />
                          )}
                          <span className="drink-row-text">
                            <span className="drink-row-name">{d.name}</span>
                            <span className="drink-row-sub">
                              {[d.origin?.place, d.origin?.region && !place.region ? US_STATES[d.origin.region]?.name : null, GLASS_NAMES[d.glass]].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                          {m && m.missing.length === 0 && (
                            <span className="badge ok" title="You have everything">
                              ✓
                            </span>
                          )}
                          {m && m.missing.length > 0 && m.missing.length <= 2 && (
                            <span className="badge near" title={`Missing: ${m.missing.map((i) => ingredientName(i.id)).join(', ')}`}>
                              −{m.missing.length}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {library.some((d) => d.origin?.note) && (
                <ul className="origin-notes">
                  {library
                    .filter((d) => d.origin?.note)
                    .map((d) => (
                      <li key={d.id}>
                        <b>{d.name}:</b> {d.origin!.note}
                      </li>
                    ))}
                </ul>
              )}

              {extras.length > 0 && (
                <>
                  <h3>
                    Also famous here <span className="count">{extras.length}</span>
                  </h3>
                  <ul className="famous-list">
                    {extras.map((x) => (
                      <li key={x.name} className="famous-card">
                        <div className="famous-head">
                          <b>{x.name}</b>
                          {x.origin.place && <span className="muted">{x.origin.place}</span>}
                        </div>
                        <p>{x.blurb}</p>
                        {x.origin.note && <p className="muted small">{x.origin.note}</p>}
                        <div className="famous-foot">
                          <span className="chips">
                            {x.keySpirits.map((s) => (
                              <span key={s} className="chip static">
                                {s}
                              </span>
                            ))}
                          </span>
                          <button className="btn small" onClick={() => onAddFamous(x)}>
                            + Add to library
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </>
      )}

      <h3>{place?.country === 'US' ? 'States with drinks' : 'Places with drinks'}</h3>
      <div className="chips browse">
        {browse.map(({ place: p, c }) => (
          <button key={p.region ?? p.country} className={`chip ${c.library ? 'has' : ''} ${place && (p.region ?? p.country) === (place.region ?? place.country) ? 'on' : ''}`} onClick={() => onSelectPlace(p)}>
            {p.name}
            <span className="chip-count">{c.library + c.extras}</span>
          </button>
        ))}
      </div>
    </article>
  );
}
