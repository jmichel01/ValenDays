import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Loader2 } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { Greeting } from '../../shared/types/models';
import { getTodayString, formatDateTime } from '../../shared/utils/date';
import { toast } from 'sonner';
import { getLocalCollection, setLocalCollection, addLocalDoc } from '../../firebase/localStorageSync';

interface GreetingPageProps {
  type: 'morning' | 'night';
}

const GreetingPage: React.FC<GreetingPageProps> = ({ type }) => {
  const { user } = useAuth();
  const [greetings, setGreetings] = useState<(Greeting & { message?: string })[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentToday, setSentToday] = useState(false);

  const collectionName = type === 'morning' ? 'goodMorning' : 'goodNight';
  const emoji = type === 'morning' ? '☀️' : '🌙';
  const label = type === 'morning' ? 'Bom Dia' : 'Boa Noite';
  const color = type === 'morning' ? 'from-amber-500/20 to-yellow-500/10 border-amber-500/20' : 'from-indigo-500/20 to-violet-500/10 border-indigo-500/20';
  const btnColor = type === 'morning' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-500 hover:bg-indigo-600';

  useEffect(() => {
    const local = getLocalCollection<Greeting & { message?: string }>(collectionName);
    setGreetings(local);
    const today = getTodayString();
    setSentToday(local.some((g) => g.author === user?.uid && g.date === today));

    if (!isFirebaseConfigured) return;

    try {
      const q = collection(db, collectionName);
      return onSnapshot(
        q,
        (snap) => {
          const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as any);
          // Sort descending in memory safely
          data.sort((a, b) => {
            const aTime = a.createdAt?.seconds ?? a.createdAt ?? 0;
            const bTime = b.createdAt?.seconds ?? b.createdAt ?? 0;
            return bTime - aTime;
          });
          setLocalCollection(collectionName, data);
          setGreetings(data);
          setSentToday(data.some((g) => g.author === user?.uid && g.date === today));
        },
        (err) => {
          console.warn(`[GreetingPage] Firestore snapshot error on ${collectionName}:`, err);
        }
      );
    } catch {
      return () => {};
    }
  }, [collectionName, user?.uid]);

  const handleSend = () => {
    if (!user || sentToday) return;
    setSending(true);
    try {
      const today = getTodayString();
      const newGreeting = {
        author: user.uid,
        authorName: user.name ?? 'Você',
        authorPhoto: user.photoURL,
        type,
        date: today,
        message: message.trim() || undefined,
      };

      const added = addLocalDoc<any>(collectionName, newGreeting, user.uid);
      const updated = [added, ...greetings];
      setGreetings(updated);
      setSentToday(true);
      setMessage('');
      toast.success(`${label} enviado! ${emoji}`);
      setSending(false);

      // Async Firestore backup
      addDoc(collection(db, collectionName), {
        ...newGreeting,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
    } catch {
      toast.error('Erro ao enviar.');
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white font-serif">{emoji} {label}</h1>
        <p className="text-white/40 text-sm mt-0.5">Envie carinho e mensagens para o seu amor</p>
      </div>

      {/* Send box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br ${color} border mb-8 text-center overflow-hidden shadow-xl`}
      >
        <motion.div
          className="text-6xl mb-4 inline-block"
          animate={sentToday ? {} : { scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {emoji}
        </motion.div>

        <p className="text-white/70 text-sm mb-4">
          {sentToday
            ? `Você já desejou ${label.toLowerCase()} hoje ❤️`
            : `Escreva uma mensagem especial de ${label.toLowerCase()}:`}
        </p>

        {!sentToday && (
          <div className="max-w-md mx-auto mb-5">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Escreva algo carinhoso de ${label.toLowerCase()} (opcional)... ❤️`}
              rows={3}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-3.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/50 resize-none font-serif leading-relaxed"
            />
          </div>
        )}

        <motion.button
          onClick={handleSend}
          disabled={sending || sentToday}
          className={`px-8 py-3.5 rounded-2xl ${btnColor} disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-base flex items-center gap-3 mx-auto transition-all shadow-lg`}
          whileHover={sentToday ? {} : { scale: 1.05 }}
          whileTap={sentToday ? {} : { scale: 0.95 }}
        >
          {sending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : type === 'morning' ? (
            <Sun size={20} />
          ) : (
            <Moon size={20} />
          )}
          {sentToday ? `${label} enviado!` : `Enviar ${label} ${emoji}`}
        </motion.button>
      </motion.div>

      {/* History */}
      <h3 className="text-white/40 text-xs font-bold uppercase tracking-widest mb-4">
        Histórico ({greetings.length})
      </h3>

      {greetings.length === 0 ? (
        <div className="text-center py-12 text-white/20 text-sm">
          Nenhum registro ainda
        </div>
      ) : (
        <div className="space-y-3">
          {greetings.map((g, idx) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="flex items-start gap-3 bg-white/5 border border-white/5 rounded-2xl p-4"
            >
              <div className="w-9 h-9 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 text-sm font-bold shrink-0">
                {g.authorName?.[0] ?? '?'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-white font-medium text-sm">
                    <span className="text-rose-300 font-bold">{g.authorName}</span> desejou {label.toLowerCase()} {emoji}
                  </p>
                  <span className="text-white/30 text-xs shrink-0">{formatDateTime(g.createdAt)}</span>
                </div>
                {g.message && (
                  <p className="text-white/80 text-sm font-serif bg-white/5 border border-white/5 rounded-xl p-3 mt-2 leading-relaxed italic">
                    "{g.message}"
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export const GoodMorningPage: React.FC = () => <GreetingPage type="morning" />;
export const GoodNightPage: React.FC = () => <GreetingPage type="night" />;
