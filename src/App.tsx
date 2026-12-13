import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import type { Drink } from './data/drinks';
import type { FamousDrink } from './data/famousDrinks';
import { ingredientName } from './data/ingredients';
import { parsePlaceKey, placeKey, type Place } from './data/places';
import { matchDrinks } from './lib/matcher';
import { buildParts, partForIngredient } from './lib/drinkParts';
import { useLibrary } from './lib/library';
import { placeCounts } from './lib/origins';
import { drinkToDraft } from './lib/draftToDrink';
import { DrinkList } from './components/DrinkList';
import { PantryMode } from './components/PantryMode';
import { RecipePanel } from './components/RecipePanel';
import { DrinkViewer } from './components/DrinkViewer';
import { AddDrink, type AddDrinkStart } from './components/AddDrink';
import { PlacePanel } from './components/map/PlacePanel';
import type { Part } from './components/three/parts';

// The map and its atlas data only load when someone opens the map.
const WorldMap = lazy(() => import('./components/map/WorldMap'));

const PANTRY_KEY = 'cocktail-explorer:pantry';
const DEFAULT_DRINK = 'old-fashioned';

function loadPantry(): string[] {
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

type View = 'glass' | 'map';

/** "#map", "#map/US-LA" or "#<drink id>". */
function readHash(): { view: View; place: Place | null; drinkId: string | null } {
  const h = decodeURIComponent(window.location.hash.slice(1));
  if (h === 'map' || h.startsWith('map/')) return { view: 'map', place: parsePlaceKey(h.slice(4)), drinkId: null };
  return { view: 'glass', place: null, drinkId: h || null };
}

export function App() {
  const library = useLibrary();
  const initial = useMemo(readHash, []);
  const [selectedId, setSelectedId] = useState(initial.drinkId ?? DEFAULT_DRINK);
  const [view, setView] = useState<View>(initial.view);
  const [place, setPlace] = useState<Place | null>(initial.place);
  const [tab, setTab] = useState<'drinks' | 'bar'>('drinks');
  const [pantry, setPantry] = useState<string[]>(loadPantry);
  const [focus, setFocus] = useState<Part | null>(null);
  const [adding, setAdding] = useState<AddDrinkStart | null>(null);

  // A user drink from the hash isn't known until IndexedDB has loaded, so fall back until then.
  const drink: Drink = library.byId[selectedId] ?? library.byId[DEFAULT_DRINK];
  useEffect(() => {
    if (library.ready && !library.byId[selectedId]) setSelectedId(DEFAULT_DRINK);
  }, [library.ready, library.byId, selectedId]);
  const parts = useMemo(() => buildParts(drink), [drink]);

  useEffect(() => {
    try {
      localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry));
    } catch {
      /* storage unavailable: pantry just won't persist */
    }
  }, [pantry]);

  useEffect(() => setFocus(null), [selectedId]);

  // Keep the URL in step: drink changes replace the entry, view and place changes push one so Back works.
  useEffect(() => {
    const want = view === 'map' ? `#map${place ? `/${placeKey(place)}` : ''}` : `#${selectedId}`;
    if (window.location.hash === want) return;
    const cur = readHash();
    const push = cur.view !== view || (view === 'map' && cur.place?.name !== place?.name);
    history[push ? 'pushState' : 'replaceState'](null, '', want);
  }, [view, place, selectedId]);

  useEffect(() => {
    const onPop = () => {
      const h = readHash();
      setView(h.view);
      setPlace(h.place);
      if (h.drinkId) setSelectedId(h.drinkId);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const matches = useMemo(
    () => (pantry.length ? Object.fromEntries(matchDrinks(pantry, library.drinks).map((m) => [m.drink.id, m])) : null),
    [pantry, library.drinks],
  );
  const counts = useMemo(() => placeCounts(library.drinks), [library.drinks]);

  const onSelectPart = useCallback((p: Part | null) => setFocus(p), []);
  const openDrink = useCallback((id: string) => {
    setSelectedId(id);
    setView('glass');
  }, []);
  const closeAdd = useCallback(() => setAdding(null), []);

  const saveDrink = useCallback(
    async (d: Drink, customs: { id: string; name: string }[], photo?: Blob) => {
      const fromMapCard = adding?.kind === 'name';
      const ok = await library.save(d, customs, photo);
      if (ok) {
        setAdding(null);
        setTab('drinks');
        // A drink added from a map card stays on the map so you see the card turn into a library entry;
        // anything else opens the new drink in the glass view.
        if (!fromMapCard) {
          setSelectedId(d.id);
          setView('glass');
        }
      }
      return ok;
    },
    [library, adding],
  );

  const deleteDrink = useCallback(
    async (d: Drink) => {
      if (!window.confirm(`Delete “${d.name}” from your library? This can't be undone.`)) return;
      await library.remove(d.id);
      setSelectedId(DEFAULT_DRINK);
    },
    [library],
  );

  const addFamous = useCallback((x: FamousDrink) => {
    const o = x.origin;
    setAdding({ kind: 'name', name: x.name, origin: { country: o.country, region: o.region ?? null, place: o.place ?? null } });
  }, []);

  return (
    <div className={`app view-${view}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◆</span> Cocktail Explorer
        </div>
        <div className="topbar-actions">
          <div className="tabs" role="tablist" aria-label="Main view">
            <button role="tab" aria-selected={view === 'glass'} className={view === 'glass' ? 'on' : ''} onClick={() => setView('glass')}>
              Glass
            </button>
            <button role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>
              Map
            </button>
          </div>
          <button className="btn primary add-btn" aria-label="Add drink" onClick={() => setAdding({ kind: 'upload' })}>
            <span aria-hidden>+</span> <span className="add-label">Add drink</span>
          </button>
        </div>
      </header>

      <aside className="left panel">
        <div className="tabs side-tabs" role="tablist" aria-label="Drinks or my bar">
          <button role="tab" aria-selected={tab === 'drinks'} className={tab === 'drinks' ? 'on' : ''} onClick={() => setTab('drinks')}>
            Drinks
          </button>
          <button role="tab" aria-selected={tab === 'bar'} className={tab === 'bar' ? 'on' : ''} onClick={() => setTab('bar')}>
            My Bar {pantry.length > 0 && <span className="tab-count">{pantry.length}</span>}
          </button>
        </div>
        {tab === 'drinks' ? (
          <DrinkList drinks={library.drinks} selectedId={drink.id} onSelect={openDrink} matches={matches} photoUrl={library.photoUrl} />
        ) : (
          <PantryMode drinks={library.drinks} pantry={pantry} setPantry={setPantry} selectedId={drink.id} onSelect={openDrink} />
        )}
      </aside>

      <main className="center">
        {view === 'glass' ? (
          <DrinkViewer drink={drink} parts={parts} selected={focus} onSelect={onSelectPart} />
        ) : (
          <Suspense fallback={<div className="map-loading">Loading map…</div>}>
            <WorldMap counts={counts} place={place} onSelect={setPlace} />
          </Suspense>
        )}
      </main>

      <aside className="right panel">
        {view === 'glass' ? (
          <RecipePanel
            drink={drink}
            parts={parts}
            pantry={pantry}
            focus={focus}
            photoUrl={library.photoUrl(drink.source?.photoId)}
            onEdit={() => setAdding({ kind: 'edit', drink, draft: drinkToDraft(drink, ingredientName) })}
            onDelete={() => void deleteDrink(drink)}
            onShowOnMap={
              drink.origin
                ? () => {
                    setPlace(parsePlaceKey(placeKey(drink.origin!)));
                    setView('map');
                  }
                : undefined
            }
            onFocus={(p) => setFocus((cur) => (cur?.key === p?.key ? null : p))}
            onFocusIngredient={(id) => {
              const p = partForIngredient(parts, id);
              setFocus((cur) => (p && cur?.key === p.key ? null : p));
            }}
          />
        ) : (
          <PlacePanel
            drinks={library.drinks}
            counts={counts}
            place={place}
            matches={matches}
            photoUrl={library.photoUrl}
            onSelectPlace={setPlace}
            onOpenDrink={openDrink}
            onAddFamous={addFamous}
          />
        )}
      </aside>

      {adding && <AddDrink key={adding.kind === 'edit' ? adding.drink.id : adding.kind === 'name' ? adding.name : 'upload'} start={adding} onClose={closeAdd} onSave={saveDrink} />}
    </div>
  );
}
