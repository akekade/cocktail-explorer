import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DRINKS, type Drink } from '../data/drinks';
import { registerCustomIngredients } from '../data/ingredients';

/**
 * The user's own drinks, kept in IndexedDB in this browser (photos are Blobs, which is too big for localStorage).
 * Every call tolerates blocked or missing storage: the app still runs, you just can't save.
 */

const DB_NAME = 'cocktail-explorer';
const DB_VERSION = 1;
const DRINK_STORE = 'drinks';
const PHOTO_STORE = 'photos';

interface StoredDrink {
  id: string;
  drink: Drink;
  /** Names for off-catalog (`x:`) ingredients this drink uses. */
  customIngredients: { id: string; name: string }[];
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DRINK_STORE)) db.createObjectStore(DRINK_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(PHOTO_STORE)) db.createObjectStore(PHOTO_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  dbPromise.catch(() => (dbPromise = null));
  return dbPromise;
}

function tx<T>(stores: string[], mode: IDBTransactionMode, run: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T | undefined> {
  return openDb().then(
    (db) =>
      new Promise<T | undefined>((resolve, reject) => {
        const t = db.transaction(stores, mode);
        const req = run(t);
        t.oncomplete = () => resolve(req ? req.result : undefined);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

async function loadAll(): Promise<StoredDrink[]> {
  try {
    return ((await tx<StoredDrink[]>([DRINK_STORE], 'readonly', (t) => t.objectStore(DRINK_STORE).getAll())) ?? []).sort(
      (a, b) => (a.drink.source?.addedAt ?? 0) - (b.drink.source?.addedAt ?? 0),
    );
  } catch {
    return [];
  }
}

async function getPhoto(photoId: string): Promise<Blob | undefined> {
  try {
    return await tx<Blob>([PHOTO_STORE], 'readonly', (t) => t.objectStore(PHOTO_STORE).get(photoId));
  } catch {
    return undefined;
  }
}

export interface Library {
  /** Built-in drinks followed by the user's own. */
  drinks: Drink[];
  userDrinks: Drink[];
  byId: Record<string, Drink>;
  ready: boolean;
  /** Save (or overwrite, if the id exists) a user drink, optionally with a photo. Resolves false if storage failed. */
  save: (drink: Drink, customIngredients: { id: string; name: string }[], photo?: Blob) => Promise<boolean>;
  remove: (id: string) => Promise<void>;
  /** Object URL for a stored photo, loading it on first request. */
  photoUrl: (photoId: string | undefined) => string | undefined;
}

export function useLibrary(): Library {
  const [stored, setStored] = useState<StoredDrink[]>([]);
  const [ready, setReady] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const requested = useRef(new Set<string>());

  useEffect(() => {
    let alive = true;
    loadAll().then((items) => {
      if (!alive) return;
      items.forEach((s) => registerCustomIngredients(s.customIngredients));
      setStored(items);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // release object URLs when the app unmounts
  const urlsRef = useRef(photoUrls);
  urlsRef.current = photoUrls;
  useEffect(() => () => Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u)), []);

  const photoUrl = useCallback(
    (photoId: string | undefined) => {
      if (!photoId) return undefined;
      if (photoUrls[photoId]) return photoUrls[photoId];
      if (!requested.current.has(photoId)) {
        requested.current.add(photoId);
        getPhoto(photoId).then((blob) => {
          if (blob) setPhotoUrls((m) => ({ ...m, [photoId]: URL.createObjectURL(blob) }));
        });
      }
      return undefined;
    },
    [photoUrls],
  );

  const save = useCallback<Library['save']>(async (drink, customIngredients, photo) => {
    registerCustomIngredients(customIngredients);
    const record: StoredDrink = { id: drink.id, drink, customIngredients };
    try {
      await tx([DRINK_STORE, PHOTO_STORE], 'readwrite', (t) => {
        t.objectStore(DRINK_STORE).put(record);
        if (photo && drink.source?.photoId) t.objectStore(PHOTO_STORE).put(photo, drink.source.photoId);
      });
    } catch {
      return false;
    }
    if (photo && drink.source?.photoId) {
      const id = drink.source.photoId;
      requested.current.add(id);
      setPhotoUrls((m) => ({ ...m, [id]: URL.createObjectURL(photo) }));
    }
    setStored((list) => {
      const i = list.findIndex((s) => s.id === drink.id);
      if (i === -1) return [...list, record];
      const next = [...list];
      next[i] = record;
      return next;
    });
    return true;
  }, []);

  const storedRef = useRef(stored);
  storedRef.current = stored;

  const remove = useCallback<Library['remove']>(async (id) => {
    const photoId = storedRef.current.find((s) => s.id === id)?.drink.source?.photoId;
    setStored((list) => list.filter((s) => s.id !== id));
    try {
      await tx([DRINK_STORE, PHOTO_STORE], 'readwrite', (t) => {
        t.objectStore(DRINK_STORE).delete(id);
        if (photoId) t.objectStore(PHOTO_STORE).delete(photoId);
      });
    } catch {
      /* already gone from the UI; nothing else to do */
    }
  }, []);

  const userDrinks = useMemo(() => stored.map((s) => s.drink), [stored]);
  const drinks = useMemo(() => [...DRINKS, ...userDrinks], [userDrinks]);
  const byId = useMemo(() => Object.fromEntries(drinks.map((d) => [d.id, d])), [drinks]);

  return { drinks, userDrinks, byId, ready, save, remove, photoUrl };
}
