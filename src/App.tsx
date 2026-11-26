import { useCallback, useEffect, useMemo, useState } from 'react';
import { DRINKS, DRINK_BY_ID } from './data/drinks';
import { matchDrinks } from './lib/matcher';
import { buildParts, partForIngredient } from './lib/drinkParts';
import { DrinkList } from './components/DrinkList';
import { PantryMode } from './components/PantryMode';
import { RecipePanel } from './components/RecipePanel';
import { DrinkViewer } from './components/DrinkViewer';
import type { Part } from './components/three/parts';

const PANTRY_KEY = 'cocktail-explorer:pantry';

function loadPantry(): string[] {
  try {
    const raw = localStorage.getItem(PANTRY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function App() {
  const [selectedId, setSelectedId] = useState(() => {
    const fromHash = window.location.hash.slice(1);
    return DRINK_BY_ID[fromHash] ? fromHash : 'old-fashioned';
  });
  const [tab, setTab] = useState<'drinks' | 'bar'>('drinks');
  const [pantry, setPantry] = useState<string[]>(loadPantry);
  const [focus, setFocus] = useState<Part | null>(null);

  const drink = DRINK_BY_ID[selectedId];
  const parts = useMemo(() => buildParts(drink), [drink]);

  useEffect(() => {
    try {
      localStorage.setItem(PANTRY_KEY, JSON.stringify(pantry));
    } catch {
      /* storage unavailable: pantry just won't persist */
    }
  }, [pantry]);

  useEffect(() => {
    setFocus(null);
    history.replaceState(null, '', `#${selectedId}`);
  }, [selectedId]);

  const matches = useMemo(
    () => (pantry.length ? Object.fromEntries(matchDrinks(pantry).map((m) => [m.drink.id, m])) : null),
    [pantry],
  );

  const select = useCallback((id: string) => setSelectedId(id), []);
  const onSelectPart = useCallback((p: Part | null) => setFocus(p), []);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">◆</span> Cocktail Explorer
        </div>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'drinks'} className={tab === 'drinks' ? 'on' : ''} onClick={() => setTab('drinks')}>
            Drinks
          </button>
          <button role="tab" aria-selected={tab === 'bar'} className={tab === 'bar' ? 'on' : ''} onClick={() => setTab('bar')}>
            My Bar {pantry.length > 0 && <span className="tab-count">{pantry.length}</span>}
          </button>
        </div>
      </header>

      <aside className="left panel">
        {tab === 'drinks' ? (
          <DrinkList drinks={DRINKS} selectedId={selectedId} onSelect={select} matches={matches} />
        ) : (
          <PantryMode pantry={pantry} setPantry={setPantry} selectedId={selectedId} onSelect={select} />
        )}
      </aside>

      <main className="center">
        <DrinkViewer drink={drink} parts={parts} selected={focus} onSelect={onSelectPart} />
      </main>

      <aside className="right panel">
        <RecipePanel
          drink={drink}
          parts={parts}
          pantry={pantry}
          focus={focus}
          onFocus={(p) => setFocus((cur) => (cur?.key === p?.key ? null : p))}
          onFocusIngredient={(id) => {
            const p = partForIngredient(parts, id);
            setFocus((cur) => (p && cur?.key === p.key ? null : p));
          }}
        />
      </aside>
    </div>
  );
}
