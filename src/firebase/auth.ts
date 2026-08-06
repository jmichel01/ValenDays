import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, ALLOWED_EMAILS } from './config';

const googleProvider = new GoogleAuthProvider();

export type AllowedEmail = typeof ALLOWED_EMAILS[number];

export const isAllowedEmail = (email: string | null): boolean => {
  if (!email) return false;
  return (ALLOWED_EMAILS as readonly string[]).includes(email);
};

export const signInWithGoogle = async (): Promise<{ success: boolean; restricted: boolean }> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    if (!isAllowedEmail(user.email)) {
      await firebaseSignOut(auth);
      return { success: false, restricted: true };
    }

    // Salvar/atualizar perfil no Firestore
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        id: user.uid,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        partnerId: null,
        fcmToken: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      });
    } else {
      await setDoc(userRef, { updatedAt: serverTimestamp() }, { merge: true });
    }

    return { success: true, restricted: false };
  } catch {
    return { success: false, restricted: false };
  }
};

export const signOut = () => firebaseSignOut(auth);

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const getUserProfile = async (uid: string) => {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  return snap.exists() ? snap.data() : null;
};

export const getPartnerUid = async (currentUid: string): Promise<string | null> => {
  // Partner é o outro usuário permitido
  const usersRef = (await import('firebase/firestore')).collection(db, 'users');
  const snap = await (await import('firebase/firestore')).getDocs(usersRef);
  const partner = snap.docs.find((d) => d.id !== currentUid);
  return partner ? partner.id : null;
};
