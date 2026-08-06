import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Loader2, Sparkles } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { Flower, FlowerSpecies } from '../../shared/types/models';
import { getTodayString, formatDate } from '../../shared/utils/date';
import { toast } from 'sonner';
import { getLocalCollection, setLocalCollection, addLocalDoc } from '../../firebase/localStorageSync';

const SPECIES: { emoji: FlowerSpecies; name: string }[] = [
  { emoji: '🌹', name: 'Rosa do Amor' },
  { emoji: '🌷', name: 'Tulipa da Paixão' },
  { emoji: '🌻', name: 'Girassol de Luz' },
  { emoji: '🌺', name: 'Hibisco Tropical' },
  { emoji: '🌸', name: 'Flor de Cerejeira' },
  { emoji: '🌼', name: 'Margarida do Carinho' },
  { emoji: '🪷', name: 'Flor de Lótus' },
  { emoji: '🪻', name: 'Lavanda Perfumada' },
  { emoji: '🌵', name: 'Cacto do Amor' },
  { emoji: '🪴', name: 'Planta da Sorte' },
  { emoji: '💐', name: 'Buquê Especial' },
  { emoji: '🍀', name: 'Trevo de 4 Folhas' },
];

const BIRDS = [
  { id: 1, y: 15, duration: 18, delay: 0, size: 28 },
  { id: 2, y: 35, duration: 22, delay: 4, size: 22 },
  { id: 3, y: 25, duration: 20, delay: 10, size: 24 },
  { id: 4, y: 50, duration: 25, delay: 14, size: 18 },
];

const GardenPage: React.FC = () => {
  const { user } = useAuth();
  const [flowers, setFlowers] = useState<Flower[]>([]);
  const [showPlant, setShowPlant] = useState(false);
  const [todayCount, setTodayCount] = useState(0);

  const MAX_DAILY_FLOWERS = 4;

  useEffect(() => {
    const local = getLocalCollection<Flower>('flowers');
    setFlowers(local);
    const today = getTodayString();
    const count = local.filter((f) => f.author === user?.uid && f.date === today).length;
    setTodayCount(count);

    try {
      const q = query(collection(db, 'flowers'), orderBy('createdAt', 'asc'));
      return onSnapshot(
        q,
        (snap) => {
          const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Flower);
          const currentLocal = getLocalCollection<Flower>('flowers');
          const mergedMap = new Map<string, Flower>();
          [...currentLocal, ...remote].forEach((item) => mergedMap.set(item.id, item));
          const merged = Array.from(mergedMap.values());

          setLocalCollection('flowers', merged);
          setFlowers(merged);
          setTodayCount(merged.filter((f) => f.author === user?.uid && f.date === today).length);
        },
        () => {
          const currentLocal = getLocalCollection<Flower>('flowers');
          setFlowers(currentLocal);
          setTodayCount(currentLocal.filter((f) => f.author === user?.uid && f.date === today).length);
        }
      );
    } catch {
      return () => {};
    }
  }, [user?.uid]);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white font-serif">🌸 Nosso Jardim Encantado</h1>
            <Sparkles className="text-amber-300 animate-pulse" size={20} />
          </div>
          <p className="text-white/40 text-sm mt-0.5">{flowers.length} flores cultivadas com amor</p>
        </div>
        <button
          onClick={() => todayCount < MAX_DAILY_FLOWERS && setShowPlant(true)}
          disabled={todayCount >= MAX_DAILY_FLOWERS}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-lg ${
            todayCount >= MAX_DAILY_FLOWERS
              ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
              : 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-pink-500/20'
          }`}
        >
          <Plus size={16} />
          {todayCount >= MAX_DAILY_FLOWERS
            ? 'Limite diário (4/4 flores) 🌸'
            : `Plantar nova flor (${todayCount}/4)`}
        </button>
      </div>

      {/* Main Enchanted Garden Box */}
      <div className="relative bg-gradient-to-b from-[#091b10] via-[#0b2414] to-[#071309] border border-emerald-500/20 rounded-3xl p-6 sm:p-10 mb-8 min-h-[380px] overflow-hidden shadow-2xl">
        {/* Ambient Sun Glow Rays */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-10 w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* Flying Birds in Sky */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {BIRDS.map((bird) => (
            <motion.div
              key={bird.id}
              initial={{ x: '-10%', y: `${bird.y}%`, opacity: 0 }}
              animate={{
                x: ['-10%', '115%'],
                y: [
                  `${bird.y}%`,
                  `${bird.y - 6}%`,
                  `${bird.y + 4}%`,
                  `${bird.y - 3}%`,
                  `${bird.y}%`,
                ],
                opacity: [0, 0.9, 0.9, 0.9, 0],
              }}
              transition={{
                duration: bird.duration,
                repeat: Infinity,
                delay: bird.delay,
                ease: 'linear',
              }}
              className="absolute flex items-center select-none"
            >
              <motion.span
                animate={{ rotate: [-8, 8, -8], y: [-2, 2, -2] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                style={{ fontSize: `${bird.size}px` }}
              >
                🕊️
              </motion.span>
            </motion.div>
          ))}
        </div>

        {/* Floating Butterflies / Fireflies */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-xl pointer-events-none select-none z-10"
            style={{
              left: `${15 + (i * 11) % 75}%`,
              top: `${40 + (i * 13) % 45}%`,
            }}
            animate={{
              y: [0, -15, 0],
              x: [0, i % 2 === 0 ? 12 : -12, 0],
              opacity: [0.3, 0.8, 0.3],
              scale: [0.8, 1.1, 0.8],
            }}
            transition={{
              duration: 3 + i * 0.7,
              repeat: Infinity,
              delay: i * 0.4,
            }}
          >
            {i % 2 === 0 ? '🦋' : '✨'}
          </motion.div>
        ))}

        {/* Garden Fence / Hills Graphic */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-emerald-950 to-transparent pointer-events-none" />

        {/* Garden Content */}
        {flowers.length === 0 ? (
          <div className="relative z-20 text-center py-20">
            <motion.div
              className="text-7xl mb-4 inline-block"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🌱
            </motion.div>
            <h3 className="text-white font-serif text-xl font-semibold mb-1">O nosso jardim está à sua espera</h3>
            <p className="text-emerald-200/60 text-sm max-w-sm mx-auto">
              Plante uma flor hoje e acompanhe o crescimento do nosso amor dia a dia!
            </p>
          </div>
        ) : (
          <div className="relative z-20 flex flex-wrap gap-4 sm:gap-6 items-end justify-center pt-12 pb-4">
            {flowers.map((flower, idx) => (
              <motion.div
                key={flower.id}
                initial={{ scale: 0, y: 30, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{
                  delay: idx * 0.04,
                  type: 'spring',
                  stiffness: 220,
                  damping: 14,
                }}
                className="cursor-pointer group relative flex flex-col items-center"
              >
                {/* Glowing Aura around flower */}
                <div className="absolute -inset-2 bg-pink-500/10 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />

                <motion.div
                  animate={{
                    y: [0, -4, 0],
                    rotate: [(idx % 3 === 0 ? -3 : 3), (idx % 3 === 0 ? 3 : -3), (idx % 3 === 0 ? -3 : 3)],
                  }}
                  transition={{
                    duration: 3 + (idx % 4) * 0.5,
                    repeat: Infinity,
                    delay: (idx % 6) * 0.3,
                  }}
                  className="text-4xl sm:text-5xl select-none filter drop-shadow-md transition-transform group-hover:scale-125"
                >
                  {flower.species}
                </motion.div>

                {/* Plant stem / soil mound */}
                <div className="w-6 h-2 bg-emerald-800/80 rounded-full mt-1 border border-emerald-600/30" />

                {/* Rich Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-30 transform scale-95 group-hover:scale-100">
                  <div className="bg-[#111113] border border-pink-500/30 rounded-2xl px-4 py-3 shadow-2xl text-xs text-white min-w-[160px] text-center">
                    <p className="font-bold text-pink-300 text-sm font-serif">{flower.authorName}</p>
                    <p className="text-white/40 text-[10px] mt-0.5">{formatDate(flower.date)}</p>
                    {flower.message && (
                      <p className="text-white/80 mt-2 font-serif italic bg-white/5 rounded-lg p-2 border border-white/5">
                        "{flower.message}"
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Legend / Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {SPECIES.map((s) => {
          const count = flowers.filter((f) => f.species === s.emoji).length;
          return (
            <div
              key={s.emoji}
              className="text-center bg-white/5 border border-white/5 rounded-2xl p-3.5 hover:border-pink-500/20 transition-colors"
            >
              <div className="text-3xl mb-1">{s.emoji}</div>
              <p className="text-white/40 text-xs font-medium">{s.name}</p>
              <p className="text-white font-bold text-sm mt-0.5">{count}x</p>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {showPlant && (
          <PlantModal
            onClose={() => setShowPlant(false)}
            totalFlowers={flowers.length}
            onPlanted={() => {
              const currentLocal = getLocalCollection<Flower>('flowers');
              setFlowers(currentLocal);
              const today = getTodayString();
              setTodayCount(currentLocal.filter((f) => f.author === user?.uid && f.date === today).length);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const PlantModal: React.FC<{ onClose: () => void; totalFlowers: number; onPlanted: () => void }> = ({
  onClose,
  totalFlowers,
  onPlanted,
}) => {
  const { user, profile } = useAuth();
  const [species, setSpecies] = useState<FlowerSpecies>('🌸');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePlant = () => {
    if (!user) return;
    setSaving(true);
    try {
      const flowerData = {
        species,
        author: user.uid,
        authorName: user.name ?? 'Você',
        date: getTodayString(),
        message: message.trim(),
        gridX: totalFlowers % 10,
        gridY: Math.floor(totalFlowers / 10),
      };

      addLocalDoc<Flower>('flowers', flowerData as any, user.uid);
      onPlanted();
      toast.success(`${species} plantada no jardim! ❤️`);
      setSaving(false);
      onClose();

      // Async Firestore backup
      addDoc(collection(db, 'flowers'), {
        ...flowerData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
    } catch {
      toast.error('Erro ao plantar.');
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
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95 }}
        className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold">Plantar uma flor</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-white/50 text-xs font-medium block mb-3">Escolha a flor:</label>
            <div className="grid grid-cols-3 gap-2">
              {SPECIES.map((s) => (
                <button
                  key={s.emoji}
                  onClick={() => setSpecies(s.emoji)}
                  className={`py-4 rounded-xl text-3xl transition-all border flex flex-col items-center gap-1 ${
                    species === s.emoji
                      ? 'border-pink-500/50 bg-pink-500/10'
                      : 'border-white/5 bg-white/5 hover:border-white/10'
                  }`}
                >
                  {s.emoji}
                  <span className="text-xs text-white/40">{s.name}</span>
                </button>
              ))}
            </div>
          </div>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mensagem para essa flor (opcional)..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-pink-500/40 transition-colors"
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all">
            Cancelar
          </button>
          <button
            onClick={handlePlant}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : species}
            Plantar flor
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GardenPage;
