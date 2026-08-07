import { db, isFirebaseConfigured } from './config';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

/**
 * Clears all local test data and (if configured) Firestore test collections
 * so the site is 100% clean and ready for presentation!
 */
export const resetAllSiteData = async (): Promise<void> => {
  // 1. Clear LocalStorage cache
  const keysToClear = [
    'vd_goodMorning',
    'vd_goodNight',
    'vd_gallery',
    'vd_galleryComments',
    'vd_flowers',
    'vd_bucketList',
    'vd_dailyReasons',
    'vd_letters',
    'vd_capsules',
    'larissa_playlist_songs',
  ];

  keysToClear.forEach((key) => {
    localStorage.removeItem(key);
  });

  // 2. Clear Firestore collections if connected
  if (isFirebaseConfigured) {
    const collectionsToClear = [
      'goodMorning',
      'goodNight',
      'gallery',
      'galleryComments',
      'flowers',
      'playlist',
    ];

    for (const colName of collectionsToClear) {
      try {
        const snap = await getDocs(collection(db, colName));
        const deletePromises = snap.docs.map((d) => deleteDoc(doc(db, colName, d.id)));
        await Promise.all(deletePromises);
      } catch (err) {
        console.warn(`Error clearing collection ${colName}:`, err);
      }
    }
  }
};
