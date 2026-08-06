import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Star, ChevronLeft, ChevronRight, MessageCircle, Trash2 } from 'lucide-react';
import type { GalleryItem, GalleryComment } from '../../../shared/types/models';
import { subscribeToComments, addComment } from '../services/gallery.service';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { formatDate, formatRelative } from '../../../shared/utils/date';

interface GalleryModalProps {
  item: GalleryItem;
  items: GalleryItem[];
  onClose: () => void;
  onLike: (item: GalleryItem) => void;
  onFavorite: (item: GalleryItem) => void;
  onNavigate: (item: GalleryItem) => void;
}

const GalleryModal: React.FC<GalleryModalProps> = ({ item, items, onClose, onLike, onFavorite, onNavigate }) => {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<GalleryComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [addingComment, setAddingComment] = useState(false);
  const currentIdx = items.findIndex((i) => i.id === item.id);

  useEffect(() => {
    const unsub = subscribeToComments(item.id, setComments);
    return unsub;
  }, [item.id]);

  const handleAddComment = () => {
    if (!commentText.trim() || !user) return;
    setAddingComment(true);
    const newComment: any = {
      id: `comment_${Date.now()}`,
      galleryItemId: item.id,
      text: commentText.trim(),
      author: user.uid,
      authorName: user.name ?? 'Você',
      authorPhoto: user.photoURL,
      createdAt: { toDate: () => new Date() },
    };

    setComments((prev) => [...prev, newComment]);
    setCommentText('');

    addComment(
      {
        galleryItemId: item.id,
        text: newComment.text,
        author: user.uid,
        authorName: newComment.authorName,
        authorPhoto: user.photoURL,
      },
      user.uid
    );
    setAddingComment(false);
  };

  const isLiked = user ? item.likes.includes(user.uid) : false;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', damping: 30 }}
          className="bg-[#111113] border border-white/10 rounded-2xl overflow-hidden max-w-5xl w-full max-h-[90vh] grid grid-cols-1 lg:grid-cols-[1fr_340px]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Media */}
          <div className="relative bg-black flex items-center justify-center min-h-[300px] lg:min-h-0">
            {item.type === 'image' ? (
              <img src={item.url} alt={item.caption} className="max-h-[70vh] w-full object-contain" />
            ) : (
              <video src={item.url} controls className="max-h-[70vh] w-full" />
            )}

            {/* Close */}
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
            >
              <X size={18} />
            </button>

            {/* Navigation arrows */}
            {currentIdx > 0 && (
              <button
                onClick={() => onNavigate(items[currentIdx - 1])}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            {currentIdx < items.length - 1 && (
              <button
                onClick={() => onNavigate(items[currentIdx + 1])}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          {/* Info panel */}
          <div className="flex flex-col overflow-hidden border-l border-white/5">
            {/* Header */}
            <div className="p-4 border-b border-white/5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-white font-semibold text-sm">{item.caption}</p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {item.authorName} · {formatDate(item.date)}
                  </p>
                </div>
                <button
                  onClick={() => onFavorite(item)}
                  className="p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <Star
                    size={16}
                    className={item.favorite ? 'text-amber-400 fill-amber-400' : 'text-white/30'}
                  />
                </button>
              </div>

              {/* Like */}
              <button
                onClick={() => onLike(item)}
                className="flex items-center gap-2 mt-3 text-sm"
              >
                <motion.div whileTap={{ scale: 1.4 }}>
                  <Heart
                    size={18}
                    className={isLiked ? 'text-rose-400 fill-rose-400' : 'text-white/30'}
                  />
                </motion.div>
                <span className={`text-sm font-medium ${isLiked ? 'text-rose-400' : 'text-white/40'}`}>
                  {item.likes.length} {item.likes.length === 1 ? 'curtida' : 'curtidas'}
                </span>
              </button>
            </div>

            {/* Comments */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="flex items-center gap-1.5 mb-2">
                <MessageCircle size={14} className="text-white/30" />
                <span className="text-white/30 text-xs font-medium">
                  {comments.length} comentário{comments.length !== 1 ? 's' : ''}
                </span>
              </div>
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2">
                  {c.authorPhoto ? (
                    <img src={c.authorPhoto} alt={c.authorName} className="w-7 h-7 rounded-full shrink-0" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-rose-500/20 shrink-0 flex items-center justify-center text-xs text-rose-400">
                      {c.authorName[0]}
                    </div>
                  )}
                  <div className="bg-white/5 rounded-xl px-3 py-2 flex-1">
                    <p className="text-white/60 text-xs font-medium">{c.authorName}</p>
                    <p className="text-white/80 text-sm">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add comment */}
            <div className="p-4 border-t border-white/5">
              <div className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleAddComment()}
                  placeholder="Escreva algo... ❤️"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/40"
                />
                <button
                  onClick={handleAddComment}
                  disabled={!commentText.trim() || addingComment}
                  className="px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-sm transition-colors"
                >
                  <Heart size={14} className="fill-white" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GalleryModal;
