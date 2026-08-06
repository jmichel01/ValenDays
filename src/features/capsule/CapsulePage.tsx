import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Lock, Clock, Unlock, X, Loader2, ChevronDown } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { TimeCapsule, CapsuleOpenInterval } from '../../shared/types/models';
import { formatCountdown, formatDate, capsuleIntervalToDate } from '../../shared/utils/date';
import { toast } from 'sonner';

import { getLocalCollection, setLocalCollection, addLocalDoc, updateLocalDoc } from '../../firebase/localStorageSync';

const INTERVALS: { key: CapsuleOpenInterval; label: string }[] = [
  { key: '1m', label: '1 mês' },
  { key: '3m', label: '3 meses' },
  { key: '6m', label: '6 meses' },
  { key: '1y', label: '1 ano' },
  { key: '2y', label: '2 anos' },
  { key: '5y', label: '5 anos' },
  { key: '10y', label: '10 anos' },
];

const CapsulePage: React.FC = () => {
  const { user, profile } = useAuth();
  const [capsules, setCapsules] = useState<TimeCapsule[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [openedCapsule, setOpenedCapsule] = useState<TimeCapsule | null>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const local = getLocalCollection<TimeCapsule>('timeCapsules');
    setCapsules(local);

    try {
      const q = query(collection(db, 'timeCapsules'), orderBy('createdAt', 'desc'));
      return onSnapshot(
        q,
        (snap) => {
          const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as TimeCapsule);
          setLocalCollection('timeCapsules', docs);
          setCapsules(docs);
        },
        () => {
          setCapsules(getLocalCollection<TimeCapsule>('timeCapsules'));
        }
      );
    } catch {
      return () => {};
    }
  }, []);

  // Update countdown every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleOpen = async (capsule: TimeCapsule) => {
    const openDate = capsule.openDate instanceof Timestamp ? capsule.openDate.toDate() : new Date(capsule.openDate as any);
    if (openDate > now) return;

    setOpenedCapsule(capsule);
    if (!capsule.opened) {
      updateLocalDoc<TimeCapsule>('timeCapsules', capsule.id, { opened: true, openedAt: Timestamp.now() });
      try {
        await updateDoc(doc(db, 'timeCapsules', capsule.id), {
          opened: true,
          openedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {}
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">⏰ Cápsula do Tempo</h1>
          <p className="text-white/40 text-sm mt-0.5">Mensagens para o futuro</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Nova cápsula
        </button>
      </div>

      {capsules.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">⏰</div>
          <p className="text-white/40 font-medium">Nenhuma cápsula criada</p>
          <p className="text-white/20 text-sm mt-1">Crie uma mensagem para o futuro!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {capsules.map((capsule, idx) => {
            const openDate = capsule.openDate.toDate();
            const isUnlocked = openDate <= now;
            const countdown = formatCountdown(openDate);

            return (
              <motion.div
                key={capsule.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className={`p-5 rounded-2xl border transition-all duration-300 ${
                  isUnlocked
                    ? 'bg-amber-500/10 border-amber-500/30 cursor-pointer hover:border-amber-500/50'
                    : 'bg-white/5 border-white/10'
                }`}
                onClick={() => isUnlocked && handleOpen(capsule)}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl shrink-0 ${isUnlocked ? 'bg-amber-500/20' : 'bg-white/10'}`}>
                    {isUnlocked ? (
                      <motion.div
                        animate={{ rotate: [0, -5, 5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Unlock size={20} className="text-amber-400" />
                      </motion.div>
                    ) : (
                      <Lock size={20} className="text-white/40" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-white font-semibold">{capsule.title}</h3>
                      {isUnlocked ? (
                        <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full shrink-0">
                          Disponível!
                        </span>
                      ) : (
                        <span className="text-xs text-white/30 shrink-0">{capsule.authorName}</span>
                      )}
                    </div>

                    {isUnlocked ? (
                      <p className="text-amber-300/60 text-sm mt-1">Clique para abrir ✨</p>
                    ) : (
                      <div className="mt-2">
                        <div className="flex items-center gap-2 text-white/40 text-xs">
                          <Clock size={12} />
                          <span>Abre em: <span className="text-white/60 font-mono font-medium">{countdown}</span></span>
                        </div>
                        <p className="text-white/20 text-xs mt-1">
                          {formatDate(openDate)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Open Capsule Modal */}
      <AnimatePresence>
        {openedCapsule && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpenedCapsule(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-[#111113] border border-amber-500/20 rounded-2xl p-8 w-full max-w-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <motion.div
                  className="text-6xl mb-4"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ⏰
                </motion.div>
                <h2 className="text-xl font-bold text-amber-300 font-serif">{openedCapsule.title}</h2>
                <p className="text-white/40 text-sm mt-1">De {openedCapsule.authorName}</p>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-5">
                <p className="text-white/80 leading-relaxed whitespace-pre-wrap font-serif">
                  {openedCapsule.message}
                </p>
              </div>

              <button
                onClick={() => setOpenedCapsule(null)}
                className="w-full mt-5 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm transition-all"
              >
                Fechar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <CreateCapsuleModal onClose={() => setShowCreate(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

const CreateCapsuleModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [interval, setInterval] = useState<CapsuleOpenInterval>('1y');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !message.trim() || !user) return;
    setSaving(true);
    try {
      const openDate = capsuleIntervalToDate(interval);
      const capsuleData = {
        title: title.trim(),
        message: message.trim(),
        attachments: [],
        openDate: Timestamp.fromDate(openDate),
        interval,
        author: user.uid,
        authorName: profile?.name ?? user.displayName ?? 'Você',
        opened: false,
        openedAt: null,
      };

      addLocalDoc<TimeCapsule>('timeCapsules', capsuleData as any, user.uid);

      try {
        const ref = await addDoc(collection(db, 'timeCapsules'), {
          ...capsuleData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: user.uid,
        });
        await updateDoc(ref, { id: ref.id });
      } catch {}

      toast.success('Cápsula criada! ❤️');
      onClose();
    } catch {
      toast.error('Erro ao criar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold">Nova cápsula do tempo</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título da cápsula..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-500/40 transition-colors"
          />

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Escreva sua mensagem para o futuro..."
            rows={8}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-amber-500/40 resize-none transition-colors font-serif leading-relaxed"
          />

          <div>
            <label className="text-white/50 text-xs font-medium block mb-2">Abrir em:</label>
            <div className="grid grid-cols-4 gap-2">
              {INTERVALS.map((i) => (
                <button
                  key={i.key}
                  onClick={() => setInterval(i.key)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium transition-all ${
                    interval === i.key
                      ? 'bg-amber-500 text-white'
                      : 'bg-white/5 border border-white/10 text-white/50 hover:text-white/70'
                  }`}
                >
                  {i.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim() || !message.trim()}
            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : '⏰'}
            Selar cápsula
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CapsulePage;
