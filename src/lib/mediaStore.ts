import type { MediaItem } from '@/lib/dayreel';

const DB_NAME = 'dayreel-media';
const STORE = 'media';
let dbPromise: Promise<IDBDatabase> | null = null;

export function mediaStoreAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) {
          req.result.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('IndexedDB unavailable'));
    });
  }
  return dbPromise;
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = run(t.objectStore(STORE));
        let result: T;
        req.onsuccess = () => {
          result = req.result as T;
        };
        req.onerror = () => reject(req.error ?? new Error('IndexedDB error'));
        t.oncomplete = () => resolve(result);
        t.onabort = () => reject(t.error ?? new Error('IndexedDB transaction aborted'));
      }),
  );
}

export function putMediaItem(item: MediaItem): Promise<void> {
  return tx<void>('readwrite', (s) => s.put(item));
}

export function deleteMediaItem(id: string): Promise<void> {
  return tx<void>('readwrite', (s) => s.delete(id));
}

export function clearMediaItems(): Promise<void> {
  return tx<void>('readwrite', (s) => s.clear());
}

export async function getAllMediaItems(): Promise<MediaItem[]> {
  const items = await tx<MediaItem[]>('readonly', (s) => s.getAll());
  return items.sort((a, b) => a.createdAt - b.createdAt);
}
