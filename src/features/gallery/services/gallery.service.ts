import { db } from '../../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc,
  updateDoc, deleteDoc, doc, serverTimestamp, arrayUnion, arrayRemove, Timestamp
} from 'firebase/firestore';
import type { GalleryItem, GalleryComment } from '../../../shared/types/models';
import {
  getLocalCollection,
  setLocalCollection,
  addLocalDoc,
  updateLocalDoc,
  deleteLocalDoc,
} from '../../../firebase/localStorageSync';

const COLLECTION = 'gallery';
const COMMENTS_COLLECTION = 'galleryComments';

export const subscribeToGallery = (callback: (items: GalleryItem[]) => void) => {
  // Emit initial local items right away so page is instant
  const initialLocal = getLocalCollection<GalleryItem>(COLLECTION);
  callback(initialLocal);

  try {
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        const firestoreItems = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GalleryItem);
        setLocalCollection(COLLECTION, firestoreItems);
        callback(firestoreItems);
      },
      () => {
        callback(getLocalCollection<GalleryItem>(COLLECTION));
      }
    );
  } catch {
    callback(getLocalCollection<GalleryItem>(COLLECTION));
    return () => {};
  }
};

export const addGalleryItem = async (
  item: Omit<GalleryItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
  uid: string
): Promise<string> => {
  // Always add to local first (INSTANT)
  const localDoc = addLocalDoc<GalleryItem>(COLLECTION, item as any, uid);

  // Background Firestore sync without blocking execution
  addDoc(collection(db, COLLECTION), {
    ...item,
    id: localDoc.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
  }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});

  return localDoc.id;
};

export const updateGalleryItem = async (id: string, data: Partial<GalleryItem>) => {
  updateLocalDoc<GalleryItem>(COLLECTION, id, data);
  updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() }).catch(() => {});
};

export const deleteGalleryItem = async (id: string) => {
  deleteLocalDoc(COLLECTION, id);
  deleteDoc(doc(db, COLLECTION, id)).catch(() => {});
};

export const toggleLike = async (itemId: string, userId: string, liked: boolean) => {
  const items = getLocalCollection<GalleryItem>(COLLECTION);
  const target = items.find((i) => i.id === itemId);
  if (target) {
    const likes = liked
      ? target.likes.filter((id) => id !== userId)
      : [...target.likes, userId];
    updateLocalDoc<GalleryItem>(COLLECTION, itemId, { likes });
  }

  const ref = doc(db, COLLECTION, itemId);
  updateDoc(ref, {
    likes: liked ? arrayRemove(userId) : arrayUnion(userId),
    updatedAt: serverTimestamp(),
  }).catch(() => {});
};

export const toggleFavorite = async (itemId: string, isFavorite: boolean) => {
  updateLocalDoc<GalleryItem>(COLLECTION, itemId, { favorite: !isFavorite });
  updateDoc(doc(db, COLLECTION, itemId), {
    favorite: !isFavorite,
    updatedAt: serverTimestamp(),
  }).catch(() => {});
};

export const subscribeToComments = (itemId: string, callback: (comments: GalleryComment[]) => void) => {
  const localComments = getLocalCollection<GalleryComment>(COMMENTS_COLLECTION).filter(
    (c) => c.galleryItemId === itemId
  );
  callback(localComments);

  try {
    const q = query(collection(db, COMMENTS_COLLECTION), orderBy('createdAt', 'asc'));
    return onSnapshot(
      q,
      (snap) => {
        const firestoreComments = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as GalleryComment);
        setLocalCollection(COMMENTS_COLLECTION, firestoreComments);
        callback(firestoreComments.filter((c) => c.galleryItemId === itemId));
      },
      () => {
        callback(
          getLocalCollection<GalleryComment>(COMMENTS_COLLECTION).filter(
            (c) => c.galleryItemId === itemId
          )
        );
      }
    );
  } catch {
    return () => {};
  }
};

export const addComment = async (
  comment: Omit<GalleryComment, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'>,
  uid: string
): Promise<void> => {
  addLocalDoc<GalleryComment>(COMMENTS_COLLECTION, comment as any, uid);

  // Increment comment count locally
  const items = getLocalCollection<GalleryItem>(COLLECTION);
  const item = items.find((i) => i.id === comment.galleryItemId);
  if (item) {
    updateLocalDoc<GalleryItem>(COLLECTION, comment.galleryItemId, {
      commentCount: (item.commentCount || 0) + 1,
    });
  }

  addDoc(collection(db, COMMENTS_COLLECTION), {
    ...comment,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
  }).then(async (ref) => {
    await updateDoc(ref, { id: ref.id });
    await updateDoc(doc(db, COLLECTION, comment.galleryItemId), {
      commentCount: (await import('firebase/firestore')).increment(1),
      updatedAt: serverTimestamp(),
    });
  }).catch(() => {});
};
