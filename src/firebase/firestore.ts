import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  type QueryConstraint,
  type DocumentData,
  type Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';

export { Timestamp, serverTimestamp };

// Generic add document
export const addDocument = async <T extends DocumentData>(
  collectionName: string,
  data: T,
  uid: string
): Promise<string> => {
  const ref = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
  });
  await updateDoc(ref, { id: ref.id });
  return ref.id;
};

// Generic set document (with custom ID)
export const setDocument = async <T extends DocumentData>(
  collectionName: string,
  id: string,
  data: T,
  uid: string
): Promise<void> => {
  await setDoc(doc(db, collectionName, id), {
    ...data,
    id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
  });
};

// Generic update
export const updateDocument = async <T extends Partial<DocumentData>>(
  collectionName: string,
  id: string,
  data: T
): Promise<void> => {
  await updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// Generic delete
export const deleteDocument = async (collectionName: string, id: string): Promise<void> => {
  await deleteDoc(doc(db, collectionName, id));
};

// Get single document
export const getDocument = async <T>(
  collectionName: string,
  id: string
): Promise<T | null> => {
  const snap = await getDoc(doc(db, collectionName, id));
  return snap.exists() ? (snap.data() as T) : null;
};

// Get collection with optional constraints
export const getCollection = async <T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> => {
  const q = query(collection(db, collectionName), ...constraints);
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as T);
};

// Realtime subscription
export const subscribeToCollection = <T>(
  collectionName: string,
  callback: (data: T[]) => void,
  ...constraints: QueryConstraint[]
): Unsubscribe => {
  const q = query(collection(db, collectionName), ...constraints);
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => d.data() as T));
  });
};

// Re-export query helpers
export { collection, doc, query, where, orderBy, limit, onSnapshot, getDocs, getDoc };
