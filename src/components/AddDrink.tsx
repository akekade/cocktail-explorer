import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, GARNISH_TYPES, GLASS_NAMES, GLASS_TYPES, ICE_NAMES, ICE_TYPES, METHODS, type Drink } from '../data/drinks';
import { INGREDIENTS } from '../data/ingredients';
import { COUNTRIES, US_STATES } from '../data/places';
import type { Draft, DraftRequest, DraftResponse } from '../lib/draftSchema';
import { draftToDrink, emptyDraft } from '../lib/draftToDrink';
import { buildParts } from '../lib/drinkParts';
import { DrinkViewer } from './DrinkViewer';
import type { Part } from './three/parts';

/** How the modal opens: fresh upload, drafting a named drink from the map, or editing a saved drink. */
export type AddDrinkStart =
  | { kind: 'upload' }
  | { kind: 'name'; name: string; origin?: Draft['origin'] }
  | { kind: 'edit'; drink: Drink; draft: Draft };

interface Props {
  start: AddDrinkStart;
  onClose: () => void;
  onSave: (drink: Drink, customIngredients: { id: string; name: string }[], photo?: Blob) => Promise<boolean>;
}

type Step = { kind: 'upload' } | { kind: 'scanning'; label: string } | { kind: 'error'; message: string } | { kind: 'review' };

const MAX_EDGE = 1568;

/** Downscale in the browser so uploads stay small; returns the JPEG blob (kept for the library) and its base64. */
async function prepareImage(file: File): Promise<{ blob: Blob; base64: string }> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That file couldn't be opened as an image.");
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the image.'))), 'image/jpeg', 0.85),
  );
  const dataUrl = await new Promise<string>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.readAsDataURL(blob);
  });
  return { blob, base64: dataUrl.slice(dataUrl.indexOf(',') + 1) };
}

async function requestDraft(body: DraftRequest, signal: AbortSignal): Promise<Draft> {
  let res: Response;
  try {
    res = await fetch('/api/draft-drink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error("Couldn't reach the recipe server. Is the dev server running?");
  }
  const data = (await res.json().catch(() => null)) as DraftResponse | null;
  if (!data) throw new Error(res.status === 404 ? "Photo scanning needs the local server, so it doesn't work on the hosted site. Run the app with `npm run dev`, or fill the recipe in by hand." : 'The server sent an unexpected response.');
  if ('error' in data) throw new Error(data.message);
  return data.draft;
}

export function AddDrink({ start, onClose, onSave }: Props) {
  const [step, setStep] = useState<Step>(start.kind === 'edit' ? { kind: 'review' } : start.kind === 'name' ? { kind: 'scanning', label: `Drafting a recipe for ${start.name}…` } : { kind: 'upload' });
  const [draft, setDraft] = useState<Draft>(() =>
    start.kind === 'edit' ? start.draft : start.kind === 'name' ? { ...emptyDraft(start.name), origin: start.origin ?? null } : emptyDraft(),
  );
  const [restaurant, setRestaurant] = useState(start.kind === 'edit' ? start.drink.source?.restaurant ?? '' : '');
  const [hint, setHint] = useState('');
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (photo && URL.revokeObjectURL(photo.url)), [photo]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const run = async (body: DraftRequest, label: string) => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setStep({ kind: 'scanning', label });
    try {
      const d = await requestDraft(body, ctrl.signal);
      if (body.name && !body.image && start.kind === 'name' && start.origin && !d.origin) d.origin = start.origin;
      setDraft(d);
      setStep({ kind: 'review' });
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      setStep({ kind: 'error', message: (e as Error).message });
    }
  };

  // Drafting a named drink from the map starts right away. run() aborts any earlier request,
  // so StrictMode's mount-unmount-mount in dev just restarts it cleanly.
  useEffect(() => {
    if (start.kind === 'name') void run({ name: start.name }, `Drafting a recipe for ${start.name}…`);
    return () => abort.current?.abort();
  }, []);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStep({ kind: 'error', message: 'Please choose an image file.' });
      return;
    }
    try {
      const { blob, base64 } = await prepareImage(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      void run({ image: { data: base64, mediaType: 'image/jpeg' }, restaurant: restaurant || undefined, name: hint || undefined }, 'Reading your photo…');
    } catch (e) {
      setStep({ kind: 'error', message: (e as Error).message });
    }
  };

  const save = async () => {
    const existing = start.kind === 'edit' ? start.drink : null;
    const photoId = photo ? `p-${Date.now().toString(36)}` : existing?.source?.photoId;
    const { drink, customNames } = draftToDrink(draft, {
      id: existing?.id,
      addedAt: existing?.source?.addedAt,
      restaurant: restaurant.trim() || undefined,
      photoId,
    });
    setSaving(true);
    setSaveError(null);
    const ok = await onSave(drink, customNames, photo?.blob);
    setSaving(false);
    if (!ok) setSaveError("Couldn't save. Your browser may be blocking storage for this site.");
  };

  const title = start.kind === 'edit' ? `Edit ${start.drink.name}` : 'Add a drink';

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${step.kind === 'review' ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        {step.kind === 'upload' && (
          <div className="upload-step">
            <p className="muted">Snap a drink you loved, or the menu it was on. Claude drafts the recipe and you check it before saving.</p>
            <div
              className={`dropzone ${dragOver ? 'over' : ''}`}
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                void onFile(e.dataTransfer.files[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileInput.current?.click()}
            >
              <span className="dropzone-icon">📷</span>
              <strong>Drop a photo here or click to choose</strong>
              <span className="muted">On a phone this opens the camera.</span>
            </div>
            <input ref={fileInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
            <div className="form-grid two">
              <label>
                Restaurant or bar <span className="muted">(optional)</span>
                <input className="search" value={restaurant} onChange={(e) => setRestaurant(e.target.value)} placeholder="e.g. Death & Co" />
              </label>
              <label>
                Which drink? <span className="muted">(helps with menus)</span>
                <input className="search" value={hint} onChange={(e) => setHint(e.target.value)} placeholder="e.g. the Oaxaca Old Fashioned" />
              </label>
            </div>
            <button className="link" onClick={() => setStep({ kind: 'review' })}>
              Or fill in a recipe by hand
            </button>
          </div>
        )}

        {step.kind === 'scanning' && (
          <div className="scanning">
            {photo && <img className="scan-photo" src={photo.url} alt="Your upload" />}
            <div className="spinner" aria-hidden />
            <p>{step.label}</p>
            <p className="muted">This usually takes 10 to 30 seconds.</p>
          </div>
        )}

        {step.kind === 'error' && (
          <div className="scanning">
            <p className="error-text">{step.message}</p>
            <div className="row-gap">
              {start.kind !== 'name' && (
                <button className="btn" onClick={() => setStep({ kind: 'upload' })}>
                  Try another photo
                </button>
              )}
              {start.kind === 'name' && (
                <button className="btn" onClick={() => void run({ name: start.name }, `Drafting a recipe for ${start.name}…`)}>
                  Try again
                </button>
              )}
              <button className="btn primary" onClick={() => setStep({ kind: 'review' })}>
                Fill in manually
              </button>
            </div>
          </div>
        )}

        {step.kind === 'review' && (
          <ReviewForm
            draft={draft}
            setDraft={setDraft}
            restaurant={restaurant}
            setRestaurant={setRestaurant}
            photoUrl={photo?.url}
            saving={saving}
            saveError={saveError}
            onSave={save}
            onCancel={onClose}
          />
        )}
      </div>
    </div>
  );
}

// ───────────────────────── review form ─────────────────────────

interface ReviewProps {
  draft: Draft;
  setDraft: (fn: (d: Draft) => Draft) => void;
  restaurant: string;
  setRestaurant: (s: string) => void;
  photoUrl?: string;
  saving: boolean;
  saveError: string | null;
  onSave: () => void;
  onCancel: () => void;
}

const PREVIEW_ID = 'preview';

function ReviewForm({ draft, setDraft, restaurant, setRestaurant, photoUrl, saving, saveError, onSave, onCancel }: ReviewProps) {
  const [focus, setFocus] = useState<Part | null>(null);
  // The viewer remounts the model (replaying the pour) when the drink id changes, so put the
  // structural choices in the id: a new glass replays the pour, typing a name doesn't.
  const preview = useMemo(() => {
    const d = draftToDrink(draft, { id: PREVIEW_ID }).drink;
    return { ...d, id: `${PREVIEW_ID}-${d.glass}-${d.ice}-${d.visual.layers.length}` };
  }, [draft]);
  const parts = useMemo(() => buildParts(preview), [preview]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const ingNames = draft.ingredients.map((i) => i.name.trim()).filter(Boolean);
  const valid = draft.name.trim() && ingNames.length > 0;

  const updateIng = (i: number, patch: Partial<Draft['ingredients'][number]>) =>
    setDraft((d) => {
      const before = d.ingredients[i].name.trim();
      const ingredients = d.ingredients.map((x, j) => (j === i ? { ...x, ...patch } : x));
      // keep layer membership pointing at the renamed ingredient
      const after = ingredients[i].name.trim();
      const layers =
        patch.name !== undefined && before !== after
          ? d.visual.layers.map((l) => ({ ...l, ingredientNames: l.ingredientNames.map((n) => (n.trim() === before ? after : n)) }))
          : d.visual.layers;
      return { ...d, ingredients, visual: { ...d.visual, layers } };
    });

  const updateLayer = (i: number, patch: Partial<Draft['visual']['layers'][number]>) =>
    setDraft((d) => ({ ...d, visual: { ...d.visual, layers: d.visual.layers.map((l, j) => (j === i ? { ...l, ...patch } : l)) } }));

  const origin = draft.origin;
  const setOrigin = (patch: Partial<NonNullable<Draft['origin']>> | null) =>
    setDraft((d) => ({ ...d, origin: patch === null ? null : { country: '', region: null, place: null, ...d.origin, ...patch } }));

  return (
    <div className="review">
      <div className="review-side">
        <div className="review-preview">
          <DrinkViewer drink={preview} parts={parts} selected={focus} onSelect={setFocus} />
        </div>
        {photoUrl && <img className="review-photo" src={photoUrl} alt="Your upload" />}
        {(draft.notes || draft.confidence !== 'high') && (
          <div className={`notice ${draft.confidence}`}>
            <b>{draft.confidence === 'low' ? 'Best guess. Please check' : draft.confidence === 'medium' ? 'Worth a quick check' : 'Note'}</b>
            {draft.notes && <span>{draft.notes}</span>}
          </div>
        )}
      </div>

      <div className="review-form">
        <div className="form-grid two">
          <label className="span-2">
            Name
            <input className="search" value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="Drink name" />
          </label>
          <label className="span-2">
            Description
            <textarea className="search" rows={2} value={draft.description} onChange={(e) => set('description', e.target.value)} />
          </label>
          <label>
            Restaurant or bar
            <input className="search" value={restaurant} onChange={(e) => setRestaurant(e.target.value)} placeholder="optional" />
          </label>
          <label>
            Category
            <select className="search" value={draft.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Glass
            <select className="search" value={draft.glass} onChange={(e) => set('glass', e.target.value)}>
              {GLASS_TYPES.map((g) => (
                <option key={g} value={g}>
                  {GLASS_NAMES[g]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ice
            <select className="search" value={draft.ice} onChange={(e) => set('ice', e.target.value)}>
              {ICE_TYPES.map((g) => (
                <option key={g} value={g}>
                  {ICE_NAMES[g]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Method
            <select className="search" value={draft.method} onChange={(e) => set('method', e.target.value)}>
              {METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            How full ({Math.round(draft.visual.fill * 100)}%)
            <input type="range" min={0.2} max={0.95} step={0.05} value={draft.visual.fill} onChange={(e) => setDraft((d) => ({ ...d, visual: { ...d.visual, fill: +e.target.value } }))} />
          </label>
        </div>

        <h3>Ingredients</h3>
        <datalist id="catalog-ingredients">
          {INGREDIENTS.map((i) => (
            <option key={i.id} value={i.name} />
          ))}
        </datalist>
        <ul className="edit-rows">
          {draft.ingredients.map((ing, i) => (
            <li key={i} className="edit-row ing">
              <input className="search amt" value={ing.amount} onChange={(e) => updateIng(i, { amount: e.target.value })} placeholder="2 oz" aria-label="Amount" />
              <input
                className="search"
                list="catalog-ingredients"
                value={ing.name}
                onChange={(e) => updateIng(i, { name: e.target.value, catalogId: null })}
                placeholder="Ingredient"
                aria-label="Ingredient"
              />
              <label className="check">
                <input type="checkbox" checked={ing.optional} onChange={(e) => updateIng(i, { optional: e.target.checked })} /> optional
              </label>
              <button className="icon-btn" aria-label="Remove ingredient" onClick={() => set('ingredients', draft.ingredients.filter((_, j) => j !== i))}>
                ×
              </button>
            </li>
          ))}
        </ul>
        <button className="link" onClick={() => set('ingredients', [...draft.ingredients, { name: '', amount: '', catalogId: null, optional: false }])}>
          + Add ingredient
        </button>

        <h3>Look in the glass</h3>
        <p className="muted small">Layers go bottom to top. Tap ingredients to say which layer they're in.</p>
        <ul className="edit-rows">
          {draft.visual.layers.map((l, i) => (
            <li key={i} className="edit-row layer">
              <div className="layer-top">
                <input type="color" value={/^#[0-9a-f]{6}$/i.test(l.color) ? l.color : '#d9a25c'} onChange={(e) => updateLayer(i, { color: e.target.value })} aria-label="Layer color" />
                <input className="search" value={l.label} onChange={(e) => updateLayer(i, { label: e.target.value })} aria-label="Layer label" />
                <label className="check" title="How see-through the liquid is">
                  clear
                  <input type="range" min={0.2} max={0.98} step={0.02} value={l.opacity} onChange={(e) => updateLayer(i, { opacity: +e.target.value })} aria-label="Opacity" />
                  solid
                </label>
                {draft.visual.layers.length > 1 && (
                  <button className="icon-btn" aria-label="Remove layer" onClick={() => setDraft((d) => ({ ...d, visual: { ...d.visual, layers: d.visual.layers.filter((_, j) => j !== i) } }))}>
                    ×
                  </button>
                )}
              </div>
              <div className="chips">
                {ingNames.map((n) => {
                  const on = l.ingredientNames.some((x) => x.trim() === n);
                  return (
                    <button
                      key={n}
                      className={`chip ${on ? 'on' : ''}`}
                      onClick={() => updateLayer(i, { ingredientNames: on ? l.ingredientNames.filter((x) => x.trim() !== n) : [...l.ingredientNames, n] })}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
        <div className="row-gap">
          <button
            className="link"
            onClick={() => setDraft((d) => ({ ...d, visual: { ...d.visual, layers: [...d.visual.layers, { label: 'Float', color: '#7a3b1c', portion: 0.3, opacity: 0.9, ingredientNames: [] }] } }))}
          >
            + Add layer
          </button>
          <label className="check">
            <input type="checkbox" checked={draft.visual.bubbles} onChange={(e) => setDraft((d) => ({ ...d, visual: { ...d.visual, bubbles: e.target.checked } }))} /> bubbly
          </label>
        </div>

        <h3>Garnish</h3>
        <ul className="edit-rows">
          {draft.garnish.map((g, i) => (
            <li key={i} className="edit-row garnish">
              <select className="search" value={g.type} onChange={(e) => set('garnish', draft.garnish.map((x, j) => (j === i ? { ...x, type: e.target.value } : x)))} aria-label="Garnish type">
                {GARNISH_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/-/g, ' ')}
                  </option>
                ))}
              </select>
              <input className="search" value={g.name} onChange={(e) => set('garnish', draft.garnish.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} aria-label="Garnish description" />
              <button className="icon-btn" aria-label="Remove garnish" onClick={() => set('garnish', draft.garnish.filter((_, j) => j !== i))}>
                ×
              </button>
            </li>
          ))}
        </ul>
        <button className="link" onClick={() => set('garnish', [...draft.garnish, { type: 'lime-wheel', name: 'Lime wheel' }])}>
          + Add garnish
        </button>

        <h3>Steps</h3>
        <textarea
          className="search"
          rows={Math.max(3, draft.steps.length + 1)}
          value={draft.steps.join('\n')}
          onChange={(e) => set('steps', e.target.value.split('\n'))}
          placeholder="One step per line"
        />

        <h3>Where it's from</h3>
        <div className="form-grid three">
          <label>
            Country
            <select className="search" value={origin?.country ?? ''} onChange={(e) => (e.target.value ? setOrigin({ country: e.target.value, region: e.target.value === 'US' ? origin?.region ?? null : null }) : setOrigin(null))}>
              <option value="">Not sure / house original</option>
              {Object.entries(COUNTRIES)
                .sort((a, b) => a[1].name.localeCompare(b[1].name))
                .map(([code, c]) => (
                  <option key={code} value={code}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          {origin?.country === 'US' && (
            <label>
              State
              <select className="search" value={origin.region ?? ''} onChange={(e) => setOrigin({ region: e.target.value || null })}>
                <option value="">Any</option>
                {Object.entries(US_STATES).map(([code, s]) => (
                  <option key={code} value={code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {origin && (
            <label>
              City or place
              <input className="search" value={origin.place ?? ''} onChange={(e) => setOrigin({ place: e.target.value || null })} placeholder="optional" />
            </label>
          )}
        </div>

        <footer className="modal-foot">
          {saveError && <span className="error-text">{saveError}</span>}
          <button className="btn" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn primary" disabled={!valid || saving} onClick={onSave} title={valid ? '' : 'Add a name and at least one ingredient'}>
            {saving ? 'Saving…' : 'Save to my library'}
          </button>
        </footer>
      </div>
    </div>
  );
}
