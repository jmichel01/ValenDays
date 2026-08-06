import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp,
  getDoc, setDoc, getDocs
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { DailyReason } from '../../shared/types/models';
import { getTodayString } from '../../shared/utils/date';
import { toast } from 'sonner';
import { DAILY_REASONS_SEED } from './dailyReasonsSeed';

import { getLocalCollection, setLocalCollection, addLocalDoc } from '../../firebase/localStorageSync';

const DailyReasonPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [reasons, setReasons] = useState<DailyReason[]>([]);
  const [todayReason, setTodayReason] = useState<string>('');
  const [showAdd, setShowAdd] = useState(false);
  const [newReason, setNewReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let local = getLocalCollection<DailyReason>('dailyReasons');
    if (local.length === 0) {
      // Seed locally
      const seededDocs = DAILY_REASONS_SEED.map((text, i) => ({
        id: `reason_${i}`,
        text,
        index: i,
        addedBy: 'system',
        createdBy: 'system',
      }));
      setLocalCollection('dailyReasons', seededDocs as any);
      local = seededDocs as any;
    }
    setReasons(local);
    calculateTodayReason(local);

    try {
      const q = query(collection(db, 'dailyReasons'), orderBy('index', 'asc'));
      return onSnapshot(
        q,
        (snap) => {
          if (snap.docs.length > 0) {
            const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DailyReason);
            setLocalCollection('dailyReasons', data);
            setReasons(data);
            calculateTodayReason(data);
          }
        },
        () => {}
      );
    } catch {
      return () => {};
    }
  }, []);

  const calculateTodayReason = (allReasons: DailyReason[]) => {
    if (allReasons.length === 0) {
      setTodayReason('Crie seu primeiro motivo de amor clicando no botão "Novo motivo" acima! ❤️');
      return;
    }
    const daysSinceStart = Math.floor(
      (new Date().getTime() - new Date('2026-04-18').getTime()) / (1000 * 60 * 60 * 24)
    );
    const idx = Math.abs(daysSinceStart) % allReasons.length;
    const item = allReasons.find((r) => r.index === idx) ?? allReasons[idx] ?? allReasons[0];
    setTodayReason(item?.text ?? '');
  };

  const handleAddReason = () => {
    if (!newReason.trim() || !user) return;
    setSaving(true);
    try {
      const maxIdx = reasons.reduce((max, r) => Math.max(max, r.index), -1);
      const reasonData = {
        text: newReason.trim(),
        index: maxIdx + 1,
        addedBy: user.name ?? 'Você',
      };

      addLocalDoc<DailyReason>('dailyReasons', reasonData as any, user.uid);
      const updated = getLocalCollection<DailyReason>('dailyReasons');
      setReasons(updated);
      calculateTodayReason(updated);

      setNewReason('');
      setShowAdd(false);
      setSaving(false);
      toast.success('Motivo adicionado! ❤️');

      addDoc(collection(db, 'dailyReasons'), {
        ...reasonData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
    } catch {
      toast.error('Erro ao adicionar.');
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">💝 Motivo do Dia</h1>
          <p className="text-white/40 text-sm mt-0.5">{reasons.length} motivos no total</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Novo motivo
        </button>
      </div>

      {/* Today's reason card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-br from-rose-500/15 via-pink-500/10 to-rose-500/5 border border-rose-500/20 rounded-3xl p-8 mb-6 overflow-hidden"
      >
        <div className="absolute top-4 right-4 text-4xl opacity-20">❤️</div>
        <div className="absolute bottom-4 left-4 text-2xl opacity-10">✨</div>

        <div className="flex items-center gap-2 mb-5">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Sparkles className="text-rose-400" size={18} />
          </motion.div>
          <span className="text-rose-400 text-xs font-bold uppercase tracking-widest">Hoje eu te amo porque...</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={todayReason}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-white text-xl sm:text-2xl font-serif leading-relaxed"
          >
            {todayReason || 'Carregando...'}
          </motion.p>
        </AnimatePresence>

        <div className="mt-6 text-white/20 text-xs">
          Atualiza todo dia à meia-noite ❤️
        </div>
      </motion.div>

      {/* Recent reasons */}
      <div>
        <h3 className="text-white/40 text-xs font-bold uppercase tracking-widest mb-3">
          Outros motivos ({reasons.length})
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {reasons.slice(0, 20).map((r, idx) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.02 }}
              className="bg-white/5 border border-white/5 rounded-xl px-4 py-3"
            >
              <p className="text-white/60 text-sm">{r.text}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-white font-semibold mb-4">Novo motivo de amor</h3>
              <textarea
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Hoje eu te amo porque..."
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/40 resize-none transition-colors font-serif"
              />
              <div className="flex gap-3 mt-4">
                <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all">
                  Cancelar
                </button>
                <button
                  onClick={handleAddReason}
                  disabled={saving || !newReason.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : '❤️'}
                  Adicionar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DailyReasonPage;
