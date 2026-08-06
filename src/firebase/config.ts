// ⚠️ SUBSTITUA PELOS VALORES DO SEU PROJETO FIREBASE
// Acesse: console.firebase.google.com → Configurações → Adicionar app web

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'SUA_API_KEY',
  authDomain: 'SEU_AUTH_DOMAIN',
  projectId: 'SEU_PROJECT_ID',
  storageBucket: 'SEU_STORAGE_BUCKET',
  messagingSenderId: 'SEU_MESSAGING_SENDER_ID',
  appId: 'SEU_APP_ID',
};

// ⚠️ SUBSTITUA PELOS E-MAILS GOOGLE DE MICHEL E LARISSA
export const ALLOWED_EMAILS = [
  'michel@gmail.com',   // ← trocar pelo e-mail real de Michel
  'larissa@gmail.com',  // ← trocar pelo e-mail real de Larissa
] as const;

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const getMessagingInstance = async () => {
  const supported = await isSupported();
  if (supported) {
    return getMessaging(app);
  }
  return null;
};

export default app;
