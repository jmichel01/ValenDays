import { useEffect, useState, useCallback } from 'react';
import { requestNotificationPermission, onForegroundMessage } from '../../firebase/fcm';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const useNotification = () => {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    let unsubscribe: (() => void) | undefined;

    const init = async () => {
      const t = await requestNotificationPermission(user.uid);
      setToken(t);

      // Listen to foreground messages
      unsubscribe = await onForegroundMessage((payload: unknown) => {
        const p = payload as { notification?: { title?: string; body?: string } };
        if (p?.notification) {
          toast(p.notification.title, {
            description: p.notification.body,
            duration: 5000,
          });
        }
      });
    };

    init();
    return () => unsubscribe?.();
  }, [user]);

  return { token };
};

export const useSendNotification = () => {
  const { user, profile } = useAuth();

  const send = useCallback(
    async (recipientId: string, type: string, title: string, body: string) => {
      if (!user || !profile) return;
      const { addDocument } = await import('../../firebase/firestore');
      await addDocument(
        'notifications',
        { type, title, body, recipientId, senderId: user.uid, read: false },
        user.uid
      );
    },
    [user, profile]
  );

  return { send };
};
