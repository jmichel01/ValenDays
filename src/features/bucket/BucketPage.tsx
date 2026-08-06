import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { BucketItem, BucketCategory } from '../../shared/types/models';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

import { getLocalCollection, setLocalCollection, addLocalDoc, updateLocalDoc, deleteLocalDoc } from '../../firebase/localStorageSync';

const CATEGORIES: { key: BucketCategory; label: string; color: string; bg: string }[] = [
  { key: 'travel', label: '✈️ Viagens', color: 'text-sky-400', bg: 'bg-sky-500/10 border-sky-500/20' },
  { key: 'home', label: '🏡 Casa', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { key: 'family', label: '👨‍👩‍👧 Família', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  { key: 'shows', label: '🎵 Shows', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
  { key: 'dreams', label: '💫 Sonhos', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
  { key: 'other', label: '🎯 Outros', color: 'text-white/60', bg: 'bg-white/5 border-white/10' },
];

const BucketPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [items, setItems] = useState<BucketItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<BucketCategory | 'all'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState<BucketItem | null>(null);

  useEffect(() => {
    const local = getLocalCollection<BucketItem>('bucketList');
    setItems(local);

    try {
      const q = query(collection(db, 'bucketList'), orderBy('createdAt', 'desc'));
      return onSnapshot(
        q,
        (snap) => {
          const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BucketItem);
          setLocalCollection('bucketList', docs);
          setItems(docs);
        },
        () => {
          setItems(getLocalCollection<BucketItem>('bucketList'));
        }
      );
    } catch {
      return () => {};
    }
  }, []);

  const filtered = activeCategory === 'all' ? items : items.filter((i) => i.category === activeCategory);
  const total = items.length;
  const done = items.filter((i) => i.status === 'done').length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleComplete = async (item: BucketItem) => {
    const newStatus = item.status === 'done' ? 'pending' : 'done';
    updateLocalDoc<BucketItem>('bucketList', item.id, {
      status: newStatus,
      completedAt: newStatus === 'done' ? Timestamp.now() : null,
    });
    setItems(getLocalCollection<BucketItem>('bucketList'));

    try {
      await updateDoc(doc(db, 'bucketList', item.id), {
        status: newStatus,
        completedAt: newStatus === 'done' ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });
    } catch {}

    if (newStatus === 'done') {
      toast.success(`"${item.title}" concluído! 🎉`);
      const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
      confetti({ particleCount: 80, spread: 60, shapes: [heart], scalar: 2, origin: { y: 0.6 } });
    }
  };

  const handleDelete = async (id: string) => {
    deleteLocalDoc('bucketList', id);
    setItems(getLocalCollection<BucketItem>('bucketList'));
    try {
      await deleteDoc(doc(db, 'bucketList', id));
    } catch {}
    toast.success('Item removido');
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">✨ Bucket List</h1>
          <p className="text-white/40 text-sm mt-0.5">Sonhos que queremos realizar</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Novo objetivo
        </button>
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/60 text-sm font-medium">Progresso</span>
            <span className="text-white font-bold text-sm">{done}/{total} ({progress}%)</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            activeCategory === 'all' ? 'bg-white text-slate-900' : 'bg-white/5 border border-white/10 text-white/50 hover:text-white/70'
          }`}
        >
          Todos
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${
              activeCategory === cat.key ? `${cat.bg} ${cat.color}` : 'bg-white/5 border-white/10 text-white/50 hover:text-white/70'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Items */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">✨</div>
          <p className="text-white/40">Nenhum objetivo nessa categoria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((item, idx) => {
            const cat = CATEGORIES.find((c) => c.key === item.category) ?? CATEGORIES[5];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`relative p-5 rounded-2xl border transition-all ${
                  item.status === 'done'
                    ? 'bg-emerald-500/5 border-emerald-500/20 opacity-70'
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Complete button */}
                  <button
                    onClick={() => handleComplete(item)}
                    className={`p-2 rounded-xl shrink-0 transition-all ${
                      item.status === 'done'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/10 text-white/40 hover:bg-emerald-500/20 hover:text-emerald-400'
                    }`}
                  >
                    <Check size={16} />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium mb-1 ${cat.color}`}>{cat.label}</div>
                    <h3 className={`font-semibold ${item.status === 'done' ? 'text-white/50 line-through' : 'text-white'}`}>
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-white/40 text-sm mt-1 line-clamp-2">{item.description}</p>
                    )}
                    <p className="text-white/20 text-xs mt-2">{item.createdByName}</p>
                  </div>

                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => setEditItem(item)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {(showCreate || editItem) && (
          <BucketFormModal
            item={editItem}
            onClose={() => { setShowCreate(false); setEditItem(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const BucketFormModal: React.FC<{ item: BucketItem | null; onClose: () => void }> = ({ item, onClose }) => {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState(item?.title ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [category, setCategory] = useState<BucketCategory>(item?.category ?? 'dreams');
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (!title.trim() || !user) return;
    setSaving(true);
    try {
      if (item) {
        updateLocalDoc<BucketItem>('bucketList', item.id, {
          title: title.trim(),
          description: description.trim(),
          category,
        });
        toast.success('Objetivo atualizado!');
        setSaving(false);
        onClose();

        updateDoc(doc(db, 'bucketList', item.id), {
          title: title.trim(),
          description: description.trim(),
          category,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      } else {
        const itemData = {
          title: title.trim(),
          description: description.trim(),
          category,
          imageUrl: null,
          status: 'pending',
          completedAt: null,
          createdByName: user.name ?? 'Você',
        };
        addLocalDoc<BucketItem>('bucketList', itemData as any, user.uid);
        toast.success('Objetivo adicionado! ✨');
        setSaving(false);
        onClose();

        addDoc(collection(db, 'bucketList'), {
          ...itemData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: user.uid,
        }).then((ref) => updateDoc(ref, { id: ref.id })).catch(() => {});
      }
    } catch {
      toast.error('Erro ao salvar.');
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
          <h3 className="text-white font-semibold">{item ? 'Editar objetivo' : 'Novo objetivo'}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título do objetivo..."
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-emerald-500/40 transition-colors"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição (opcional)..."
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-emerald-500/40 resize-none transition-colors"
          />
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setCategory(cat.key)}
                className={`py-2 px-3 rounded-xl text-xs font-medium transition-all border ${
                  category === cat.key ? `${cat.bg} ${cat.color}` : 'bg-white/5 border-white/10 text-white/40 hover:text-white/60'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/50 text-sm hover:text-white transition-all">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !title.trim()}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {item ? 'Salvar' : 'Adicionar'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BucketPage;
