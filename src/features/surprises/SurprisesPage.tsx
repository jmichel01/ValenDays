import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Lock, X, Loader2 } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { Surprise, SurpriseUnlockMode } from '../../shared/types/models';
import { formatDate } from '../../shared/utils/date';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { getLocalCollection, setLocalCollection, addLocalDoc, updateLocalDoc } from '../../firebase/localStorageSync';

const SurprisesPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [surprises, setSurprises] = useState<Surprise[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [openedSurprise, setOpenedSurprise] = useState<Surprise | null>(null);

  useEffect(() => {
    const local = getLocalCollection<Surprise>('surprises');
    setSurprises(local);

    try {
      const q = query(collection(db, 'surprises'), orderBy('createdAt', 'desc'));
      return onSnapshot(
        q,
        (snap) => {
          const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Surprise);
          setLocalCollection('surprises', docs);
          setSurprises(docs);
        },
        () => {
          setSurprises(getLocalCollection<Surprise>('surprises'));
        }
      );
    } catch {
      return () => {};
    }
  }, []);

  const canOpen = (s: Surprise): boolean => {
    if (s.unlockMode === 'immediate') return true;
    if (s.unlockMode === 'date' && s.unlockDate) {
      const d = s.unlockDate instanceof Timestamp ? s.unlockDate.toDate() : new Date(s.unlockDate as any);
      return d <= new Date();
    }
    if (s.unlockMode === 'manual') return s.unlocked;
    return true;
  };

  const triggerHeartConfetti = () => {
    const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
    const heartPink = confetti.shapeFromText({ text: '💖', scalar: 2 });
    const heartSparkle = confetti.shapeFromText({ text: '💕', scalar: 2 });

    confetti({
      particleCount: 80,
      spread: 90,
      shapes: [heart, heartPink, heartSparkle],
      scalar: 2,
      origin: { y: 0.6 },
    });

    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        shapes: [heart, heartPink],
        scalar: 1.8,
        origin: { x: 0, y: 0.7 },
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        shapes: [heart, heartSparkle],
        scalar: 1.8,
        origin: { x: 1, y: 0.7 },
      });
    }, 250);
  };

  const handleOpen = async (surprise: Surprise) => {
    if (!canOpen(surprise)) return;
    setOpenedSurprise(surprise);

    if (!surprise.unlocked) {
      updateLocalDoc<Surprise>('surprises', surprise.id, { unlocked: true });
      try {
        await updateDoc(doc(db, 'surprises', surprise.id), {
          unlocked: true,
          unlockedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {}
    }

    triggerHeartConfetti();
  };

  const handleManualUnlock = async (surprise: Surprise, e: React.MouseEvent) => {
    e.stopPropagation();
    updateLocalDoc<Surprise>('surprises', surprise.id, { unlocked: true });
    setSurprises(getLocalCollection<Surprise>('surprises'));
    try {
      await updateDoc(doc(db, 'surprises', surprise.id), {
        unlocked: true,
        unlockedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch {}
    toast.success('Surpresa liberada! 🎁');
  };

  const [activeTab, setActiveTab] = useState<'pending' | 'opened'>('pending');

  const pendingSurprises = surprises.filter((s) => !s.unlocked);
  const openedSurprisesList = surprises.filter((s) => s.unlocked);
  const displayedSurprises = activeTab === 'pending' ? pendingSurprises : openedSurprisesList;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">🎁 Caixa de Surpresas</h1>
          <p className="text-white/40 text-sm mt-0.5">Presentes escondidos para abrir</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Nova surpresa
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-white/5 border border-white/10 rounded-2xl p-1 mb-6 gap-1">
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-sky-500 text-white shadow-md'
              : 'text-white/50 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🎁 Surpresas a Abrir</span>
          <span className="bg-black/30 px-2 py-0.5 rounded-full text-[10px] font-bold">{pendingSurprises.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('opened')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'opened'
              ? 'bg-rose-500 text-white shadow-md'
              : 'text-white/50 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🎉 Surpresas Abertas</span>
          <span className="bg-black/30 px-2 py-0.5 rounded-full text-[10px] font-bold">{openedSurprisesList.length}</span>
        </button>
      </div>

      {displayedSurprises.length === 0 ? (
        <div className="text-center py-20 bg-white/5 border border-white/5 rounded-3xl">
          <div className="text-5xl mb-3">{activeTab === 'pending' ? '🎁' : '💖'}</div>
          <p className="text-white/50 font-medium">
            {activeTab === 'pending' ? 'Nenhuma surpresa pendente a abrir' : 'Nenhuma surpresa foi aberta ainda'}
          </p>
          <p className="text-white/20 text-xs mt-1">
            {activeTab === 'pending'
              ? 'As surpresas liberadas aparecerão na aba de surpresas abertas! ❤️'
              : 'Assim que você abrir uma surpresa, ela ficará guardada aqui! ✨'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayedSurprises.map((s, idx) => {
            const openable = canOpen(s);

            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => openable && handleOpen(s)}
                className={`relative p-5 rounded-2xl border transition-all duration-300 ${
                  openable
                    ? 'bg-sky-500/10 border-sky-500/30 cursor-pointer hover:border-sky-500/50'
                    : 'bg-white/5 border-white/10'
                }`}
              >
                <div className="flex items-start gap-4">
                  <motion.div
                    className={`p-3 rounded-xl shrink-0 text-2xl ${openable ? 'bg-sky-500/20' : 'bg-white/10'}`}
                    animate={openable ? { rotate: [-2, 2, -2] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {s.unlocked ? '💖' : '🎁'}
                  </motion.div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-white font-semibold">{s.title}</h3>
                      {!s.unlocked && s.unlockMode === 'manual' && (
                        <button
                          onClick={(e) => handleManualUnlock(s, e)}
                          className="text-xs bg-sky-500/20 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full hover:bg-sky-500/30 transition-colors shrink-0"
                        >
                          Liberar
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 text-xs text-white/40">
                      {openable ? (
                        <span className="text-sky-400">Clique para abrir! ✨</span>
                      ) : (
                        <>
                          <Lock size={11} />
                          <span>
                            {s.unlockMode === 'date' && s.unlockDate
                              ? `Abre em ${formatDate(s.unlockDate)}`
                              : 'Aguardando liberação'}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-white/30 text-xs mt-1">De: {s.authorName}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Open surprise modal with bursting hearts */}
      <AnimatePresence>
        {openedSurprise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden"
            onClick={() => setOpenedSurprise(null)}
          >
            {/* Bursting floating hearts */}
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 1,
                  scale: 0.5,
                }}
                animate={{
                  x: (Math.random() - 0.5) * 400,
                  y: -150 - Math.random() * 300,
                  opacity: [1, 0.8, 0],
                  scale: [0.5, 1.2, 0.8],
                  rotate: (Math.random() - 0.5) * 60,
                }}
                transition={{
                  duration: 2 + Math.random() * 1.5,
                  ease: 'easeOut',
                }}
                className="absolute text-3xl pointer-events-none select-none"
              >
                {['❤️', '💖', '💕', '💗', '💓'][i % 5]}
              </motion.div>
            ))}

            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="bg-[#111113] border border-sky-500/20 rounded-3xl p-8 w-full max-w-md text-center relative z-10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                className="text-7xl mb-6 inline-block"
                animate={{ scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                💖
              </motion.div>
              <h2 className="text-xl font-bold text-white font-serif mb-2">{openedSurprise.title}</h2>
              <p className="text-white/40 text-sm mb-6">De {openedSurprise.authorName} ❤️</p>

              {openedSurprise.text && (
                <div className="bg-white/5 rounded-2xl p-5 text-left border border-white/5">
                  <p className="text-white/90 leading-relaxed font-serif text-base">{openedSurprise.text}</p>
                </div>
              )}
              {openedSurprise.contentUrl && ['image', 'gif'].includes(openedSurprise.contentType) && (
                <img src={openedSurprise.contentUrl} alt="" className="rounded-xl w-full max-h-64 object-contain mt-3" />
              )}
              {openedSurprise.contentUrl && openedSurprise.contentType === 'video' && (
                <video src={openedSurprise.contentUrl} controls className="rounded-xl w-full mt-3" />
              )}
              {openedSurprise.contentUrl && openedSurprise.contentType === 'audio' && (
                <audio src={openedSurprise.contentUrl} controls className="w-full mt-3" />
              )}

              <button
                onClick={() => setOpenedSurprise(null)}
                className="w-full mt-6 py-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 hover:bg-rose-500/30 text-sm font-semibold transition-all"
              >
                Fechar com amor ❤️
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreate && (
          <CreateSurpriseModal onClose={() => setShowCreate(false)} onCreated={() => setSurprises(getLocalCollection<Surprise>('surprises'))} />
        )}
      </AnimatePresence>
    </div>
  );
};

const CreateSurpriseModal: React.FC<{ onClose: () => void; onCreated: () => void }> = ({ onClose, onCreated }) => {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [unlockMode, setUnlockMode] = useState<SurpriseUnlockMode>('immediate');
  const [unlockDate, setUnlockDate] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (!title.trim() || !user) return;
    setSaving(true);
    try {
      const surpriseData = {
        title: title.trim(),
        contentType: 'text',
        contentUrl: null,
        text: text.trim() || null,
        unlockMode,
        unlockDate: unlockMode === 'date' && unlockDate ? Timestamp.fromDate(new Date(unlockDate)) : null,
        unlocked: unlockMode === 'immediate',
        unlockedAt: unlockMode === 'immediate' ? Timestamp.now() : null,
        author: user.uid,
        authorName: user.name ?? 'Você',
        recipient: 'partner',
      };

      addLocalDoc<Surprise>('surprises', surpriseData as any, user.uid);
      onCreated();
      toast.success('Surpresa criada! 🎁');
      setSaving(false);
      onClose();

      // Async background sync
      addDoc(collection(db, 'surprises'), {
        ...surpriseData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
    } catch {
      toast.error('Erro ao criar.');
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
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold">Nova surpresa</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nome da surpresa..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-sky-500/40 transition-colors"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Mensagem da surpresa... ❤️"
            rows={5}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-sky-500/40 resize-none transition-colors font-serif"
          />

          <div>
            <label className="text-white/50 text-xs font-medium block mb-2">Como liberar:</label>
            <div className="grid grid-cols-3 gap-2">
              {(['immediate', 'date', 'manual'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setUnlockMode(mode)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-all border ${
                    unlockMode === mode
                      ? 'bg-sky-500 border-sky-500 text-white'
                      : 'bg-white/5 border-white/10 text-white/50 hover:text-white/70'
                  }`}
                >
                  {mode === 'immediate' ? '⚡ Imediato' : mode === 'date' ? '📅 Data' : '🔐 Manual'}
                </button>
              ))}
            </div>
          </div>

          {unlockMode === 'date' && (
            <input
              type="datetime-local"
              value={unlockDate}
              onChange={(e) => setUnlockDate(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-sky-500/40 transition-colors"
            />
          )}
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : '🎁'}
            Criar surpresa
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SurprisesPage;
