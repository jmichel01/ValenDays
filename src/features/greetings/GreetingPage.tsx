import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Loader2, Image as ImageIcon, X, Heart } from 'lucide-react';
import { db, isFirebaseConfigured } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { Greeting } from '../../shared/types/models';
import { getTodayString, formatDateTime } from '../../shared/utils/date';
import { compressImage } from '../../shared/utils/imageCompressor';
import { toast } from 'sonner';
import { getLocalCollection, setLocalCollection, addLocalDoc } from '../../firebase/localStorageSync';

interface GreetingPageProps {
  type: 'morning' | 'night';
}

const GreetingPage: React.FC<GreetingPageProps> = ({ type }) => {
  const { user } = useAuth();
  const [greetings, setGreetings] = useState<Greeting[]>([]);
  const [message, setMessage] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentToday, setSentToday] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const collectionName = type === 'morning' ? 'goodMorning' : 'goodNight';
  const emoji = type === 'morning' ? '☀️' : '🌙';
  const label = type === 'morning' ? 'Bom Dia' : 'Boa Noite';
  const color = type === 'morning' ? 'from-amber-500/20 to-yellow-500/10 border-amber-500/20' : 'from-indigo-500/20 to-violet-500/10 border-indigo-500/20';
  const btnColor = type === 'morning' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-500 hover:bg-indigo-600';

  useEffect(() => {
    const local = getLocalCollection<Greeting>(collectionName);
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

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    if (!user || sentToday) return;
    setSending(true);
    try {
      const today = getTodayString();
      let photoUrl: string | undefined = undefined;

      if (photoFile) {
        photoUrl = await compressImage(photoFile);
      }

      const newGreeting = {
        author: user.uid,
        authorName: user.name ?? 'Você',
        authorPhoto: user.photoURL,
        type,
        date: today,
        message: message.trim() || undefined,
        photoUrl,
      };

      const added = addLocalDoc<any>(collectionName, newGreeting, user.uid);
      const updated = [added, ...greetings];
      setGreetings(updated);
      setSentToday(true);
      setMessage('');
      clearPhoto();
      toast.success(`${label} enviado! ${emoji}`);
      setSending(false);

      // Async Firestore backup (Sem notificação push, apenas salvo na nuvem)
      if (isFirebaseConfigured) {
        addDoc(collection(db, collectionName), {
          ...newGreeting,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: user.uid,
        }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
      }
    } catch {
      toast.error('Erro ao enviar.');
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white font-serif">{emoji} {label}</h1>
        <p className="text-white/40 text-sm mt-0.5">Envie mensagens e fotos carinhosas para o seu amor</p>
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
            : `Escreva uma mensagem ou envie uma foto de ${label.toLowerCase()}:`}
        </p>

        {!sentToday && (
          <div className="max-w-md mx-auto mb-5 space-y-3">
            {/* Textarea */}
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Escreva algo carinhoso de ${label.toLowerCase()}... ❤️`}
              rows={3}
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-3.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/50 resize-none font-serif leading-relaxed"
            />

            {/* Photo Attachment preview or button */}
            <div className="flex flex-col items-center">
              {photoPreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-white/20 max-h-48 w-full bg-black/40">
                  <img src={photoPreview} alt="Preview" className="w-full h-48 object-cover" />
                  <button
                    onClick={clearPhoto}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white hover:bg-black transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 text-xs text-white/60 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 px-4 py-2 rounded-full transition-all"
                >
                  <ImageIcon size={15} />
                  <span>Anexar uma foto ❤️</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>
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
        <div className="space-y-4">
          {greetings.map((g, idx) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-300 text-xs font-bold shrink-0">
                    {g.authorName?.[0] ?? '?'}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm leading-none">
                      <span className="text-rose-300">{g.authorName}</span> desejou {label.toLowerCase()} {emoji}
                    </p>
                  </div>
                </div>
                <span className="text-white/30 text-xs">{formatDateTime(g.createdAt)}</span>
              </div>

              {g.message && (
                <p className="text-white/90 text-sm font-serif bg-black/20 border border-white/5 rounded-xl p-3.5 leading-relaxed italic mb-3">
                  "{g.message}"
                </p>
              )}

              {g.photoUrl && (
                <div className="rounded-xl overflow-hidden border border-white/10 max-h-72 bg-black/40">
                  <img
                    src={g.photoUrl}
                    alt="Foto do Bom Dia / Boa Noite"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export const GoodMorningPage: React.FC = () => <GreetingPage type="morning" />;
export const GoodNightPage: React.FC = () => <GreetingPage type="night" />;
