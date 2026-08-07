// Firebase Config — lê credenciais de variáveis de ambiente (Vercel / .env local)
// Para configurar: copie .env.example → .env e preencha com as credenciais do Firebase

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

// E-mails permitidos para autenticação Google
export const ALLOWED_EMAILS = [
  'michel@gmail.com',
  'larissa@gmail.com',
] as const;

// Flag para saber se o Firebase foi configurado com credenciais reais
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

if (!isFirebaseConfigured) {
  console.warn(
    '⚠️ Firebase não configurado! Dados ficarão apenas no localStorage.\n' +
    'Configure as variáveis VITE_FIREBASE_* no .env ou no Vercel Dashboard.'
  );
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const getMessagingInstance = async () => {
  if (!isFirebaseConfigured) return null;
  const supported = await isSupported();
  if (supported) {
    return getMessaging(app);
  }
  return null;
};

export default app;
