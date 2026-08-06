import { getToken, onMessage } from 'firebase/messaging';
import { getMessagingInstance } from './config';
import { updateDocument } from './firestore';

// ⚠️ Substitua pela sua VAPID key do Firebase Console
// Firebase Console → Cloud Messaging → Web Push certificates → Generate key pair
const VAPID_KEY = 'SUA_VAPID_KEY_AQUI';

export const requestNotificationPermission = async (userId: string): Promise<string | null> => {
  try {
    const messaging = await getMessagingInstance();
    if (!messaging) return null;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    const token = await getToken(messaging, { vapidKey: VAPID_KEY });
    if (token) {
      await updateDocument('users', userId, { fcmToken: token });
    }
    return token;
  } catch {
    return null;
  }
};

export const onForegroundMessage = async (callback: (payload: unknown) => void) => {
  const messaging = await getMessagingInstance();
  if (!messaging) return () => {};
  return onMessage(messaging, callback);
};

export type NotificationType =
  | 'nova_carta'
  | 'nova_foto'
  | 'novo_video'
  | 'nova_surpresa'
  | 'nova_flor'
  | 'bom_dia'
  | 'boa_noite'
  | 'bucket_atualizado'
  | 'capsula_liberada';

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  icon?: string;
  data?: Record<string, string>;
}

export const NOTIFICATION_TEMPLATES: Record<NotificationType, (name: string) => NotificationPayload> = {
  nova_carta: (name) => ({
    type: 'nova_carta',
    title: '✉️ Nova carta de amor!',
    body: `${name} escreveu uma carta para você ❤️`,
  }),
  nova_foto: (name) => ({
    type: 'nova_foto',
    title: '📸 Nova foto na galeria!',
    body: `${name} adicionou uma nova memória ❤️`,
  }),
  novo_video: (name) => ({
    type: 'novo_video',
    title: '🎥 Novo vídeo na galeria!',
    body: `${name} compartilhou um vídeo especial ❤️`,
  }),
  nova_surpresa: (name) => ({
    type: 'nova_surpresa',
    title: '🎁 Você tem uma surpresa!',
    body: `${name} preparou algo especial para você ❤️`,
  }),
  nova_flor: (name) => ({
    type: 'nova_flor',
    title: '🌸 Nova flor no jardim!',
    body: `${name} plantou uma flor para você ❤️`,
  }),
  bom_dia: (name) => ({
    type: 'bom_dia',
    title: '☀️ Bom dia, meu amor!',
    body: `${name} desejou bom dia para você ❤️`,
  }),
  boa_noite: (name) => ({
    type: 'boa_noite',
    title: '🌙 Boa noite, meu amor!',
    body: `${name} desejou boa noite para você ❤️`,
  }),
  bucket_atualizado: (name) => ({
    type: 'bucket_atualizado',
    title: '✅ Sonho realizado!',
    body: `${name} concluiu um objetivo do Bucket List ❤️`,
  }),
  capsula_liberada: (_name) => ({
    type: 'capsula_liberada',
    title: '⏰ Cápsula do Tempo aberta!',
    body: 'Uma cápsula do tempo está disponível para leitura ❤️',
  }),
};

// Salvar notificação no Firestore para histórico
export const saveNotification = async (
  _collectionName: string,
  payload: NotificationPayload,
  recipientId: string,
  senderId: string
) => {
  const { addDocument } = await import('./firestore');
  await addDocument(
    'notifications',
    {
      ...payload,
      recipientId,
      senderId,
      read: false,
    },
    senderId
  );
};
