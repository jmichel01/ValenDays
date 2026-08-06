import { Timestamp } from 'firebase/firestore';

export interface SyncDoc {
  id: string;
  createdAt?: any;
  updatedAt?: any;
  [key: string]: any;
}

export const getLocalCollection = <T extends SyncDoc>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(`vd_${key}`);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const setLocalCollection = <T extends SyncDoc>(key: string, items: T[]): void => {
  try {
    localStorage.setItem(`vd_${key}`, JSON.stringify(items));
  } catch (e) {
    console.warn('LocalStorage quota exceeded or disabled', e);
  }
};

export const addLocalDoc = <T extends SyncDoc>(key: string, docData: Omit<T, 'id'>, uid: string): T => {
  const items = getLocalCollection<T>(key);
  const id = `${key}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const now = Timestamp.now();
  const newDoc = {
    ...docData,
    id,
    createdAt: now,
    updatedAt: now,
    createdBy: uid,
  } as unknown as T;

  items.unshift(newDoc);
  setLocalCollection(key, items);
  return newDoc;
};

export const updateLocalDoc = <T extends SyncDoc>(key: string, id: string, patch: Partial<T>): void => {
  const items = getLocalCollection<T>(key);
  const idx = items.findIndex((i) => i.id === id);
  if (idx !== -1) {
    items[idx] = {
      ...items[idx],
      ...patch,
      updatedAt: Timestamp.now(),
    };
    setLocalCollection(key, items);
  }
};

export const deleteLocalDoc = (key: string, id: string): void => {
  const items = getLocalCollection(key);
  const filtered = items.filter((i) => i.id !== id);
  setLocalCollection(key, filtered);
};
