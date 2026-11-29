import { GLASS_NAMES, ICE_NAMES, type Drink } from '../data/drinks';
import { placeName } from '../data/places';
import { ingredientName } from '../data/ingredients';
import { hasIngredient } from '../lib/matcher';
import type { Part } from './three/parts';
import type { DrinkParts } from '../lib/drinkParts';

interface Props {
  drink: Drink;
  parts: DrinkParts;
  pantry: string[];
  focus: Part | null;
  onFocus: (part: Part | null) => void;
  onFocusIngredient: (id: string) => void;
  /** Object URL of the user's photo, for drinks they added. */
  photoUrl?: string;
  onEdit: () => void;
  onDelete: () => void;
  onShowOnMap?: () => void;
}

export function RecipePanel({ drink, parts, pantry, focus, onFocus, onFocusIngredient, photoUrl, onEdit, onDelete, onShowOnMap }: Props) {
  const pantrySet = new Set(pantry);
  const showStock = pantry.length > 0;

  return (
    <article className="recipe">
      {photoUrl && <img className="recipe-photo" src={photoUrl} alt={`Your photo of ${drink.name}`} />}
      <div className="recipe-cat">{drink.category}</div>
      <h2>{drink.name}</h2>
      {(drink.source || drink.origin) && (
        <div className="recipe-source">
          {drink.source?.restaurant && <span>From {drink.source.restaurant}</span>}
          {drink.origin && (
            <button className="link" onClick={onShowOnMap} title="Show on the map">
              📍 {[drink.origin.place, placeName(drink.origin.country, drink.origin.region)].filter(Boolean).join(', ')}
            </button>
          )}
          {drink.source && <span className="muted">Added {new Date(drink.source.addedAt).toLocaleDateString()}</span>}
        </div>
      )}
      {drink.description && <p className="recipe-desc">{drink.description}</p>}

      <div className="meta">
        <span className="meta-chip">
          <b>Method</b>
          {drink.method}
        </span>
        <span className="meta-chip clickable" onClick={() => onFocus(parts.glass)}>
          <b>Glass</b>
          {GLASS_NAMES[drink.glass]}
        </span>
        <span className="meta-chip clickable" onClick={() => onFocus(parts.ice)}>
          <b>Ice</b>
          {ICE_NAMES[drink.ice]}
        </span>
      </div>

      <h3>Ingredients</h3>
      <ul className="ing-list">
        {drink.ingredients.map((ing) => {
          const on = focus?.ids.includes(ing.id);
          const have = hasIngredient(ing, pantrySet);
          return (
            <li key={ing.id}>
              <button className={`ing-row ${on ? 'focus' : ''}`} onClick={() => onFocusIngredient(ing.id)}>
                {showStock && <span className={`stock ${have ? 'have' : ing.optional ? 'opt' : 'need'}`}>{have ? '✓' : '·'}</span>}
                <span className="ing-amt">{ing.amount}</span>
                <span className="ing-name">
                  {ingredientName(ing.id)}
                  {ing.alt && <span className="ing-alt"> or {ing.alt.map(ingredientName).join(' / ')}</span>}
                  {ing.optional && <span className="ing-opt">optional</span>}
                  {ing.note && <span className="ing-note">{ing.note}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {drink.garnish.length > 0 && (
        <>
          <h3>Garnish</h3>
          <ul className="garnish-list">
            {drink.garnish.map((g, i) => {
              const part = parts.garnish[i];
              return (
                <li key={i}>
                  <button className={`garnish-pill ${focus?.key === part.key ? 'focus' : ''}`} onClick={() => onFocus(part)}>
                    {g.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {drink.steps.length > 0 && (
        <>
          <h3>Steps</h3>
          <ol className="steps">
            {drink.steps.map((s, i) => (
              <li key={i}>
                <span className="step-num">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </>
      )}

      {drink.source?.kind === 'user' && (
        <div className="recipe-actions">
          <button className="btn" onClick={onEdit}>
            Edit recipe
          </button>
          <button className="btn danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
