import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Mail, Lock, Clock, Loader2, X, Heart, Send } from 'lucide-react';
import { db } from '../../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { useAuth } from '../../shared/contexts/AuthContext';
import type { Letter } from '../../shared/types/models';
import { formatRelative, formatDate } from '../../shared/utils/date';
import { toast } from 'sonner';

import {
  getLocalCollection, setLocalCollection, addLocalDoc, updateLocalDoc
} from '../../firebase/localStorageSync';

const LettersPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [openLetter, setOpenLetter] = useState<Letter | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [openedIds, setOpenedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initial local items
    const local = getLocalCollection<Letter>('letters');
    setLetters(local);

    try {
      const q = query(collection(db, 'letters'), orderBy('createdAt', 'desc'));
      return onSnapshot(
        q,
        (snap) => {
          const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Letter);
          setLocalCollection('letters', docs);
          setLetters(docs);
        },
        () => {
          setLetters(getLocalCollection<Letter>('letters'));
        }
      );
    } catch {
      return () => {};
    }
  }, []);

  const handleOpen = async (letter: Letter) => {
    setOpenLetter(letter);
    setOpenedIds((prev) => new Set([...prev, letter.id]));
    if (!letter.opened && letter.author !== user?.uid) {
      updateLocalDoc<Letter>('letters', letter.id, { opened: true, openedAt: Timestamp.now() });
      try {
        await updateDoc(doc(db, 'letters', letter.id), {
          opened: true,
          openedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {}
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">✉️ Pombo Correio</h1>
          <p className="text-white/40 text-sm mt-0.5">Cartas do coração</p>
        </div>
        <button
          onClick={() => setShowCompose(true)}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Escrever carta
        </button>
      </div>

      {/* Letters */}
      {letters.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">✉️</div>
          <p className="text-white/40 font-medium">Nenhuma carta ainda</p>
          <p className="text-white/20 text-sm mt-1">Escreva a primeira carta de amor!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {letters.map((letter, idx) => {
            const isOwn = letter.author === user?.uid;
            const isUnopened = !letter.opened && !isOwn && !openedIds.has(letter.id);

            return (
              <motion.div
                key={letter.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={() => handleOpen(letter)}
                className="relative cursor-pointer group"
              >
                {/* Envelope */}
                <div className={`
                  relative p-5 rounded-2xl border transition-all duration-300
                  ${isUnopened
                    ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/50'
                    : 'bg-white/5 border-white/10 hover:border-white/20'}
                `}>
                  {/* Envelope flap decoration */}
                  <div className={`absolute top-0 left-0 right-0 h-8 rounded-t-2xl flex items-center justify-center ${
                    isUnopened ? 'bg-rose-500/20' : 'bg-white/5'
                  }`}>
                    <div className="w-8 h-0.5 bg-white/10 rounded-full" />
                  </div>

                  <div className="mt-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-xl ${isUnopened ? 'bg-rose-500/20' : 'bg-white/10'}`}>
                          {isUnopened ? (
                            <Lock size={16} className="text-rose-400" />
                          ) : (
                            <Mail size={16} className="text-white/50" />
                          )}
                        </div>
                        {isUnopened && (
                          <span className="text-xs font-medium text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full">
                            Nova carta ❤️
                          </span>
                        )}
                      </div>
                      {isOwn && (
                        <span className="text-xs text-white/30 bg-white/5 px-2 py-0.5 rounded-full">Enviada</span>
                      )}
                    </div>

                    <h3 className="text-white font-semibold mb-1 line-clamp-1">{letter.title}</h3>
                    <p className="text-white/40 text-sm line-clamp-2">{letter.body.replace(/[#*_`]/g, '')}</p>

                    <div className="flex items-center gap-2 mt-3 text-white/40 text-xs">
                      <Clock size={12} />
                      <span className="font-medium text-rose-300">De: {letter.authorName}</span>
                      <span>·</span>
                      <span>{formatRelative(letter.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* View Letter Modal */}
      <AnimatePresence>
        {openLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpenLetter(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white font-serif">{openLetter.title}</h2>
                  <p className="text-white/40 text-sm mt-0.5">
                    De: {openLetter.authorName} · {formatDate(openLetter.date)}
                  </p>
                </div>
                <button onClick={() => setOpenLetter(null)} className="text-white/40 hover:text-white p-1">
                  <X size={20} />
                </button>
              </div>

              <div className="prose prose-invert prose-sm max-w-none">
                <p className="text-white/80 leading-relaxed whitespace-pre-wrap font-serif text-base">
                  {openLetter.body}
                </p>
              </div>

              {openLetter.attachments?.length > 0 && (
                <div className="mt-6 grid grid-cols-2 gap-2">
                  {openLetter.attachments.map((url, i) => (
                    <img key={i} src={url} alt="" className="rounded-xl w-full object-cover aspect-square" />
                  ))}
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-white/5 text-right">
                <span className="text-rose-400/60 text-sm font-serif">Com amor, {openLetter.authorName} ❤️</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compose Modal */}
      <AnimatePresence>
        {showCompose && (
          <ComposeModal onClose={() => setShowCompose(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

const ComposeModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { user, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  // Auto-save draft
  useEffect(() => {
    const saved = localStorage.getItem('letter_draft');
    if (saved) {
      try {
        const { title: t, body: b } = JSON.parse(saved);
        setTitle(t ?? '');
        setBody(b ?? '');
      } catch {}
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('letter_draft', JSON.stringify({ title, body }));
    }, 1500);
    return () => clearTimeout(timer);
  }, [title, body]);

  const handleSend = async () => {
    if (!title.trim() || !body.trim() || !user) return;
    setSaving(true);
    try {
      const recipientName = user.partnerName;
      const letterData = {
        title: title.trim(),
        body: body.trim(),
        attachments: [],
        author: user.uid,
        authorName: user.name,
        recipient: recipientName,
        date: Timestamp.now(),
        opened: false,
        openedAt: null,
      };

      addLocalDoc<Letter>('letters', letterData as any, user.uid);

      try {
        const ref = await addDoc(collection(db, 'letters'), {
          ...letterData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          createdBy: user.uid,
        });
        await updateDoc(ref, { id: ref.id });
      } catch {}

      localStorage.removeItem('letter_draft');
      toast.success(`Carta enviada para ${recipientName}! ❤️`);
      onClose();
    } catch {
      toast.error('Erro ao enviar. Tente novamente.');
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
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold">
            Escrever carta para <span className="text-rose-400 font-serif">{user?.partnerName}</span> ❤️
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-white/20 text-xs">Salvo automaticamente</span>
            <button onClick={onClose} className="text-white/40 hover:text-white"><X size={18} /></button>
          </div>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título da carta..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/40 mb-3 transition-colors"
        />

        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Escreva sua carta aqui... ❤️"
          rows={12}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/40 resize-none transition-colors font-serif leading-relaxed"
        />

        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="px-4 py-2.5 rounded-xl border border-white/10 text-white/50 hover:text-white text-sm transition-all">
            Cancelar
          </button>
          <button
            onClick={handleSend}
            disabled={saving || !title.trim() || !body.trim()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-sm font-semibold transition-all"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            Enviar carta ❤️
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LettersPage;
