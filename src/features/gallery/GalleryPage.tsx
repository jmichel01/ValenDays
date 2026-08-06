import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, SlidersHorizontal, Heart, Star, Video, Image as ImageIcon, Trash2
} from 'lucide-react';
import { useGallery } from './hooks/useGallery';
import GalleryModal from './components/GalleryModal';
import GalleryUpload from './components/GalleryUpload';
import type { GalleryItem } from '../../shared/types/models';
import { useAuth } from '../../shared/contexts/AuthContext';

const FILTERS = [
  { key: 'all', label: 'Todas' },
  { key: 'image', label: 'Fotos' },
  { key: 'video', label: 'Vídeos' },
  { key: 'favorite', label: 'Favoritos' },
] as const;

const SORTS = [
  { key: 'newest', label: 'Mais recentes' },
  { key: 'oldest', label: 'Mais antigos' },
] as const;

const GalleryPage: React.FC = () => {
  const { user } = useAuth();
  const {
    items, allItems, filter, setFilter, search, setSearch,
    sortOrder, setSortOrder, handleLike, handleFavorite, handleDelete
  } = useGallery();

  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showSort, setShowSort] = useState(false);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white font-serif">📸 Nossa Galeria</h1>
          <p className="text-white/40 text-sm mt-0.5">{allItems.length} memórias</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all"
        >
          <Plus size={16} />
          Adicionar memória
        </button>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar memórias..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/40 transition-colors"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 gap-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f.key
                  ? 'bg-rose-500 text-white'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="relative">
          <button
            onClick={() => setShowSort(!showSort)}
            className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white/50 hover:text-white text-xs font-medium transition-all"
          >
            <SlidersHorizontal size={14} />
            {SORTS.find((s) => s.key === sortOrder)?.label}
          </button>
          <AnimatePresence>
            {showSort && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="absolute right-0 top-full mt-1 bg-[#1a1a1d] border border-white/10 rounded-xl overflow-hidden z-10 min-w-[160px]"
              >
                {SORTS.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => { setSortOrder(s.key); setShowSort(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      sortOrder === s.key ? 'text-rose-400 bg-rose-500/10' : 'text-white/60 hover:bg-white/5'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Pinterest-style masonry grid */}
      {items.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📸</div>
          <p className="text-white/40 font-medium">Ainda sem memórias aqui</p>
          <p className="text-white/20 text-sm mt-1">Adicione a primeira foto ou vídeo!</p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="break-inside-avoid mb-4"
            >
              <GalleryCard
                item={item}
                userId={user?.uid ?? ''}
                isAdmin={user?.role === 'admin' || user?.uid === 'michel'}
                onClick={() => setSelectedItem(item)}
                onLike={() => handleLike(item)}
                onFavorite={() => handleFavorite(item)}
                onDelete={() => handleDelete(item.id)}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {selectedItem && (
          <GalleryModal
            item={selectedItem}
            items={items}
            onClose={() => setSelectedItem(null)}
            onLike={handleLike}
            onFavorite={handleFavorite}
            onNavigate={setSelectedItem}
          />
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUpload && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowUpload(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#111113] border border-white/10 rounded-2xl p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-white font-semibold">Nova memória</h3>
                <button onClick={() => setShowUpload(false)} className="text-white/40 hover:text-white">
                  ✕
                </button>
              </div>
              <GalleryUpload onClose={() => setShowUpload(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Gallery Card inline component
interface GalleryCardProps {
  item: GalleryItem;
  userId: string;
  isAdmin: boolean;
  onClick: () => void;
  onLike: () => void;
  onFavorite: () => void;
  onDelete: () => void;
}

const GalleryCard: React.FC<GalleryCardProps> = ({ item, userId, isAdmin, onClick, onLike, onFavorite, onDelete }) => {
  const isLiked = item.likes.includes(userId);
  const canDelete = isAdmin || item.author === userId;

  return (
    <div
      className="group relative rounded-xl overflow-hidden bg-white/5 border border-white/5 cursor-pointer hover:border-white/10 transition-all duration-300"
      onClick={onClick}
    >
      {item.type === 'image' ? (
        <img
          src={item.url}
          alt={item.caption}
          className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div className="relative aspect-video bg-black">
          <video src={item.url} className="w-full h-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <Video className="text-white" size={32} />
          </div>
        </div>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
        <p className="text-white text-xs font-medium truncate">{item.caption}</p>
        <p className="text-white/50 text-xs">{item.authorName}</p>
      </div>

      {/* Action buttons */}
      <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="p-1.5 rounded-lg bg-red-500/70 hover:bg-red-600 text-white transition-colors"
            title="Excluir memória"
          >
            <Trash2 size={12} />
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onFavorite(); }}
          className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 transition-colors"
        >
          <Star size={12} className={item.favorite ? 'text-amber-400 fill-amber-400' : 'text-white'} />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onLike(); }}
          className="p-1.5 rounded-lg bg-black/60 hover:bg-black/80 transition-colors"
        >
          <Heart size={12} className={isLiked ? 'text-rose-400 fill-rose-400' : 'text-white'} />
        </button>
      </div>

      {/* Like count badge */}
      {item.likes.length > 0 && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/60 rounded-full px-2 py-0.5">
          <Heart size={10} className="text-rose-400 fill-rose-400" />
          <span className="text-white text-xs">{item.likes.length}</span>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
