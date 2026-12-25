import { useMemo, useState } from 'react';
import { CATEGORIES, GLASS_NAMES, type Category, type Drink } from '../data/drinks';
import { ingredientName } from '../data/ingredients';
import { originText } from '../lib/origins';
import type { DrinkMatch } from '../lib/matcher';

interface Props {
  drinks: Drink[];
  selectedId: string;
  onSelect: (id: string) => void;
  matches: Record<string, DrinkMatch> | null;
  photoUrl: (photoId: string | undefined) => string | undefined;
}

const MINE = 'My Drinks';
type Filter = Category | 'All' | typeof MINE;

export function DrinkList({ drinks, selectedId, onSelect, matches, photoUrl }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Filter>('All');
  const hasMine = drinks.some((d) => d.source?.kind === 'user');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drinks.filter((d) => {
      if (category === MINE ? d.source?.kind !== 'user' : category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.ingredients.some((i) => ingredientName(i.id).toLowerCase().includes(q)) ||
        !!d.source?.restaurant?.toLowerCase().includes(q) ||
        GLASS_NAMES[d.glass].toLowerCase().includes(q) ||
        originText(d.origin).toLowerCase().includes(q)
      );
    });
  }, [drinks, query, category]);

  return (
    <div className="drink-list">
      <input
        className="search"
        type="search"
        placeholder="Drink, ingredient or place"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="chips filters">
        {(['All', ...(hasMine ? [MINE] : []), ...CATEGORIES] as Filter[]).map((c) => (
          <button key={c} className={`chip ${category === c ? 'on' : ''}`} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <ul className="list">
        {filtered.map((d) => {
          const m = matches?.[d.id];
          const top = d.visual.layers[d.visual.layers.length - 1];
          const base = d.visual.layers[0];
          const thumb = photoUrl(d.source?.photoId);
          return (
            <li key={d.id}>
              <button className={`drink-row ${d.id === selectedId ? 'active' : ''}`} onClick={() => onSelect(d.id)}>
                {thumb ? (
                  <img className="swatch photo" src={thumb} alt="" />
                ) : (
                  <span className="swatch" style={{ background: `linear-gradient(180deg, ${top.color}, ${base.color})` }} />
                )}
                <span className="drink-row-text">
                  <span className="drink-row-name">{d.name}</span>
                  <span className="drink-row-sub">{d.source?.restaurant ? `From ${d.source.restaurant}` : GLASS_NAMES[d.glass]}</span>
                </span>
                {m && m.missing.length === 0 && <span className="badge ok" title="You have everything">✓</span>}
                {m && m.missing.length > 0 && m.missing.length <= 2 && (
                  <span className="badge near" title={`Missing: ${m.missing.map((i) => ingredientName(i.id)).join(', ')}`}>
                    −{m.missing.length}
                  </span>
                )}
              </button>
            </li>
          );
        })}
        {filtered.length === 0 && <li className="empty">{query ? <>No drinks match “{query}”.</> : 'No drinks here yet.'}</li>}
      </ul>
    </div>
  );
}
