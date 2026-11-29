import { useMemo, useState } from 'react';
import { INGREDIENTS, ingredientName, isCustomIngredient, searchIngredients, type IngredientCategory } from '../data/ingredients';
import { groupMatches, normalizeIngredient, type DrinkMatch } from '../lib/matcher';
import type { Drink } from '../data/drinks';

interface Props {
  drinks: Drink[];
  pantry: string[];
  setPantry: (ids: string[]) => void;
  selectedId: string;
  onSelect: (id: string) => void;
}

export function PantryMode({ drinks, pantry, setPantry, selectedId, onSelect }: Props) {
  const [text, setText] = useState('');
  const [highlight, setHighlight] = useState(0);
  const [showCatalog, setShowCatalog] = useState(pantry.length === 0);
  const [notFound, setNotFound] = useState<string | null>(null);

  const suggestions = useMemo(() => searchIngredients(text, pantry).slice(0, 7), [text, pantry]);
  const results = useMemo(() => groupMatches(pantry, drinks), [pantry, drinks]);

  const add = (ids: string[]) => {
    const next = [...pantry];
    for (const id of ids) if (!next.includes(id)) next.push(id);
    setPantry(next);
  };
  const remove = (id: string) => setPantry(pantry.filter((p) => p !== id));
  const toggle = (id: string) => (pantry.includes(id) ? remove(id) : add([id]));

  const submit = () => {
    // allow pasting a comma-separated list
    const pieces = text.split(/[,\n;]+/).map((s) => s.trim()).filter(Boolean);
    if (pieces.length > 1) {
      const ids: string[] = [];
      const missed: string[] = [];
      for (const p of pieces) {
        const id = normalizeIngredient(p) ?? searchIngredients(p)[0]?.id;
        if (id) ids.push(id);
        else missed.push(p);
      }
      add(ids);
      setNotFound(missed.length ? missed.join(', ') : null);
      setText('');
      return;
    }
    const pick = suggestions[highlight] ?? suggestions[0];
    const id = pick?.id ?? normalizeIngredient(text);
    if (id) {
      add([id]);
      setNotFound(null);
    } else if (text.trim()) {
      setNotFound(text.trim());
    }
    setText('');
    setHighlight(0);
  };

  const grouped = useMemo(() => {
    const g = new Map<IngredientCategory | 'From your drinks', { id: string; name: string }[]>();
    for (const ing of INGREDIENTS) {
      if (!g.has(ing.category)) g.set(ing.category, []);
      g.get(ing.category)!.push(ing);
    }
    // off-catalog ingredients used by drinks you added (e.g. mezcal), so you can tick them too
    const custom = new Map<string, string>();
    for (const d of drinks) for (const i of d.ingredients) if (isCustomIngredient(i.id)) custom.set(i.id, ingredientName(i.id));
    if (custom.size) g.set('From your drinks', [...custom].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)));
    return [...g.entries()];
  }, [drinks]);

  return (
    <div className="pantry">
      <p className="pantry-intro">Add what's in your bar and we'll show you what you can make.</p>

      <div className="combo">
        <input
          className="search"
          placeholder="e.g. bourbon, lemon, sugar"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setHighlight(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setHighlight((h) => Math.max(h - 1, 0));
            } else if (e.key === 'Backspace' && !text && pantry.length) {
              remove(pantry[pantry.length - 1]);
            }
          }}
          aria-label="Add an ingredient"
        />
        {text && suggestions.length > 0 && !text.includes(',') && (
          <ul className="suggest">
            {suggestions.map((s, i) => (
              <li key={s.id}>
                <button
                  className={i === highlight ? 'on' : ''}
                  onMouseEnter={() => setHighlight(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    add([s.id]);
                    setText('');
                  }}
                >
                  {s.name}
                  <span>{s.category}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {notFound && <div className="not-found">Couldn't find: {notFound}</div>}

      {pantry.length > 0 && (
        <div className="pantry-chips">
          {pantry.map((id) => (
            <span key={id} className="pchip">
              {ingredientName(id)}
              <button aria-label={`Remove ${ingredientName(id)}`} onClick={() => remove(id)}>
                ×
              </button>
            </span>
          ))}
          <button className="link" onClick={() => setPantry([])}>
            Clear all
          </button>
        </div>
      )}

      {pantry.length > 0 && (
        <div className="results">
          <ResultGroup title="You can make" tone="ok" items={results.canMake} selectedId={selectedId} onSelect={onSelect} empty="Nothing yet. Check the near misses below." />
          <ResultGroup title="Missing one ingredient" tone="near" items={results.missingOne} selectedId={selectedId} onSelect={onSelect} />
          <ResultGroup title="Missing two ingredients" tone="far" items={results.missingTwo} selectedId={selectedId} onSelect={onSelect} />
        </div>
      )}
      <button className="link catalog-toggle" onClick={() => setShowCatalog((s) => !s)}>
        {showCatalog ? '▾ Hide ingredient shelf' : '▸ Browse the ingredient shelf'}
      </button>
      {showCatalog && (
        <div className="catalog">
          {grouped.map(([cat, ings]) => (
            <div key={cat} className="catalog-group">
              <div className="catalog-title">{cat}</div>
              <div className="chips">
                {ings.map((ing) => (
                  <button key={ing.id} className={`chip ${pantry.includes(ing.id) ? 'on' : ''}`} onClick={() => toggle(ing.id)}>
                    {ing.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

function ResultGroup({
  title,
  tone,
  items,
  selectedId,
  onSelect,
  empty,
}: {
  title: string;
  tone: 'ok' | 'near' | 'far';
  items: DrinkMatch[];
  selectedId: string;
  onSelect: (id: string) => void;
  empty?: string;
}) {
  if (!items.length && !empty) return null;
  return (
    <section className={`result-group ${tone}`}>
      <h4>
        {title} <span className="count">{items.length}</span>
      </h4>
      {items.length === 0 && <div className="empty">{empty}</div>}
      <ul>
        {items.map((m) => (
          <li key={m.drink.id}>
            <button className={`result-row ${m.drink.id === selectedId ? 'active' : ''}`} onClick={() => onSelect(m.drink.id)}>
              <span className="swatch" style={{ background: m.drink.visual.layers[0].color }} />
              <span className="drink-row-text">
                <span className="drink-row-name">{m.drink.name}</span>
                {m.missing.length > 0 && (
                  <span className="drink-row-sub">
                    Need: {m.missing.map((i) => [i.id, ...(i.alt ?? [])].map(ingredientName).join(' or ')).join(', ')}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
