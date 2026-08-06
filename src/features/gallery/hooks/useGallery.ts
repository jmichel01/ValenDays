import { useEffect, useState, useCallback } from 'react';
import { subscribeToGallery, deleteGalleryItem, toggleLike, toggleFavorite } from '../services/gallery.service';
import { useAuth } from '../../../shared/contexts/AuthContext';
import type { GalleryItem } from '../../../shared/types/models';

type FilterType = 'all' | 'image' | 'video' | 'favorite';

export const useGallery = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  useEffect(() => {
    const unsub = subscribeToGallery(setItems);
    return unsub;
  }, []);

  const filteredItems = items
    .filter((item) => {
      if (filter === 'image') return item.type === 'image';
      if (filter === 'video') return item.type === 'video';
      if (filter === 'favorite') return item.favorite;
      return true;
    })
    .filter((item) =>
      search ? item.caption.toLowerCase().includes(search.toLowerCase()) : true
    )
    .sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return sortOrder === 'newest' ? bTime - aTime : aTime - bTime;
    });

  const handleLike = useCallback(
    (item: GalleryItem) => {
      if (!user) return;
      const liked = item.likes.includes(user.uid);
      const newLikes = liked
        ? item.likes.filter((id) => id !== user.uid)
        : [...item.likes, user.uid];

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, likes: newLikes } : i))
      );
      toggleLike(item.id, user.uid, liked);
    },
    [user]
  );

  const handleFavorite = useCallback((item: GalleryItem) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, favorite: !item.favorite } : i))
    );
    toggleFavorite(item.id, item.favorite);
  }, []);

  const handleDelete = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    deleteGalleryItem(id);
  }, []);

  return {
    items: filteredItems,
    allItems: items,
    filter,
    setFilter,
    search,
    setSearch,
    sortOrder,
    setSortOrder,
    handleLike,
    handleFavorite,
    handleDelete,
  };
};
