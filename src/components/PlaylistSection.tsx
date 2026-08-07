import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Heart, Plus, X, Trash2, BarChart3, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { db, isFirebaseConfigured } from '../firebase/config';
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp
} from 'firebase/firestore';

interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  platform: 'spotify' | 'youtube';
  isFavorite: boolean;
  addedAt: string;
}

const PLAYLIST_COLLECTION = 'playlist';
const LOCAL_KEY = 'larissa_playlist_songs';

const DEFAULT_SONGS: Song[] = [
  {
    id: 'default-1',
    title: 'I Just Might',
    artist: 'Bruno Mars',
    url: 'https://open.spotify.com/track/6290xSg2K9YgQcT78Jv863',
    platform: 'spotify',
    isFavorite: true,
    addedAt: new Date('2026-06-12T12:00:00.000Z').toISOString()
  },
  {
    id: 'default-2',
    title: 'Die With A Smile',
    artist: 'Bruno Mars & Lady Gaga',
    url: 'https://www.youtube.com/watch?v=kPa7bsKwL-c',
    platform: 'youtube',
    isFavorite: false,
    addedAt: new Date('2026-06-12T12:01:00.000Z').toISOString()
  }
];

// Helper: ler do localStorage
const getLocalSongs = (): Song[] | null => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

// Helper: salvar no localStorage
const saveLocalSongs = (songs: Song[]) => {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(songs));
  } catch (e) {
    console.warn('localStorage quota exceeded', e);
  }
};

const CAROUSEL_PHOTOS = [
  '/fotos-playlist/foto1.jpg',
  '/fotos-playlist/foto2.jpg',
  '/fotos-playlist/foto3.jpg',
  '/fotos-playlist/foto4.jpg',
  '/fotos-playlist/foto5.jpg',
];

const SpotifyIcon = () => (
  <svg className="w-5 h-5 text-[#1DB954] fill-current" viewBox="0 0 24 24">
    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.892-.982-.336.076-.67-.135-.746-.47-.077-.337.135-.67.472-.746 3.856-.88 7.15-.497 9.816 1.135.295.18.387.565.21.86zm1.223-2.72c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.078-1.182-.413.125-.847-.107-.972-.52-.125-.413.107-.847.52-.972 3.668-1.114 8.238-.575 11.35 1.34.367.227.487.708.26 1.074zm.107-2.833C14.48 8.87 8.784 8.683 5.47 9.69c-.512.155-1.04-.135-1.196-.648-.156-.513.136-1.04.648-1.197 3.804-1.155 10.1-0.94 14.05 1.407.46.273.61.87.337 1.33-.273.46-.87.61-1.33.337z" />
  </svg>
);

const YoutubeIcon = () => (
  <svg className="w-5 h-5 text-[#FF0000] fill-current" viewBox="0 0 24 24">
    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.5 12 3.5 12 3.5s-7.518 0-9.388.553a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11C4.482 20.5 12 20.5 12 20.5s7.518 0 9.388-.553a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

// Helper function to extract Spotify Track ID
const getSpotifyTrackId = (url: string): string | null => {
  const reg = /spotify(?:\.com)?(?:\/[a-z]{2}-[a-z]{2})?\/track\/([a-zA-Z0-9]+)/;
  const match = url.match(reg);
  if (match && match[1]) return match[1];

  const uriReg = /spotify:track:([a-zA-Z0-9]+)/;
  const uriMatch = url.match(uriReg);
  if (uriMatch && uriMatch[1]) return uriMatch[1];

  return null;
};

// Helper function to extract YouTube Video ID
const getYoutubeVideoId = (url: string): string | null => {
  const reg = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(reg);
  if (match && match[1]) return match[1];
  return null;
};

const IntroFloatingHearts = () => {
  const hearts = Array.from({ length: 18 }).map((_, i) => ({
    id: i,
    left: Math.random() * 80 + 10,
    delay: Math.random() * 1.5,
    duration: Math.random() * 2.5 + 2,
    size: Math.random() * 20 + 15
  }));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          className="absolute text-rose-500/50"
          style={{ left: `${h.left}%`, bottom: '0%', fontSize: `${h.size}px` }}
          initial={{ y: '10vh', opacity: 0 }}
          animate={{ y: '-110vh', opacity: [0, 0.8, 0.8, 0] }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeOut"
          }}
        >
          ❤️
        </motion.div>
      ))}
    </div>
  );
};

// Floating hearts emitter around the active player
const PlayerFloatingHearts = () => {
  const hearts = Array.from({ length: 8 }).map((_, i) => ({
    id: i,
    left: Math.random() * 90 + 5,
    delay: Math.random() * 2,
    duration: Math.random() * 3 + 2.5,
    scale: Math.random() * 0.4 + 0.6
  }));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          className="absolute text-rose-500/30"
          style={{ left: `${h.left}%`, bottom: '0%', fontSize: '20px' }}
          initial={{ y: '20px', opacity: 0, scale: h.scale }}
          animate={{ y: '-150%', opacity: [0, 0.8, 0.8, 0], scale: h.scale }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: "easeOut"
          }}
        >
          ❤️
        </motion.div>
      ))}
    </div>
  );
};

// Sub-component for individual Song Cards
const SongCard: React.FC<{
  song: Song;
  isPlaying: boolean;
  onPlay: (song: Song) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ song, isPlaying, onPlay, onToggleFavorite, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [hoverHearts, setHoverHearts] = useState<{ id: number; left: number; delay: number; scale: number }[]>([]);

  useEffect(() => {
    if (isHovered) {
      const newHearts = Array.from({ length: 6 }).map((_, i) => ({
        id: Math.random() + i,
        left: Math.random() * 80 + 10, // 10% to 90%
        delay: Math.random() * 0.4,
        scale: Math.random() * 0.4 + 0.6
      }));
      setHoverHearts(newHearts);
    } else {
      setHoverHearts([]);
    }
  }, [isHovered]);

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className={`relative rounded-2xl p-5 border flex flex-col justify-between transition-all duration-300 overflow-hidden group ${
        isPlaying
          ? 'bg-gradient-to-br from-rose-50 to-rose-100/70 border-rose-500 shadow-md ring-2 ring-rose-300/40 glow-rose scale-[1.01]'
          : song.isFavorite
          ? 'bg-gradient-to-br from-amber-50/70 to-rose-50/50 border-romantic-gold/50 shadow-md ring-1 ring-romantic-gold-light/40 gold-glow'
          : 'bg-white/80 border-rose-100 hover:border-rose-300 shadow-sm hover:shadow-md'
      }`}
    >
      {/* Floating Hearts Particles on Hover */}
      <AnimatePresence>
        {isHovered && hoverHearts.map((heart) => (
          <motion.span
            key={heart.id}
            initial={{ y: 20, opacity: 0, scale: heart.scale }}
            animate={{ y: -80, opacity: [0, 1, 0.8, 0], scale: heart.scale * 1.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, delay: heart.delay, ease: 'easeOut' }}
            className="absolute text-rose-400 text-sm pointer-events-none select-none z-10"
            style={{ left: `${heart.left}%`, bottom: '20%' }}
          >
            ❤️
          </motion.span>
        ))}
      </AnimatePresence>

      {/* Decorative background details */}
      {song.isFavorite && !isPlaying && (
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-romantic-gold-light/20 to-transparent rounded-bl-full pointer-events-none" />
      )}

      {/* Main card header info */}
      <div className="relative">
        {/* Top actions */}
        <div className="flex justify-between items-start mb-3">
          <div className={`p-2.5 rounded-xl ${
            isPlaying
              ? 'bg-rose-500 text-white animate-pulse'
              : song.isFavorite
              ? 'bg-romantic-gold-light/30 text-romantic-gold-dark'
              : 'bg-rose-50 text-rose-500'
          }`}>
            <Music size={18} className={isHovered ? 'animate-bounce' : ''} />
          </div>

          <div className="flex items-center gap-1.5 z-20">
            {/* Favorite toggle */}
            <button
              onClick={() => onToggleFavorite(song.id)}
              title={song.isFavorite ? 'Remover dos favoritos' : 'Marcar como favorita'}
              className={`p-1.5 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 ${
                song.isFavorite
                  ? 'text-romantic-gold bg-romantic-gold-light/25'
                  : 'text-rose-300 hover:text-rose-500 hover:bg-rose-50'
              }`}
            >
              <Heart size={16} className={song.isFavorite ? 'fill-current' : ''} />
            </button>
            {/* Delete button */}
            <button
              onClick={() => onDelete(song.id)}
              title="Excluir música"
              className="p-1.5 rounded-full text-rose-300 hover:text-red-600 hover:bg-red-50 transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Text */}
        <h3 className={`text-base font-bold font-serif leading-snug group-hover:text-rose-700 transition-colors pr-8 ${
          isPlaying ? 'text-rose-950' : 'text-slate-800'
        }`}>
          {song.title}
        </h3>
        <p className="text-xs text-rose-800/80 font-medium mt-1">
          {song.artist}
        </p>
      </div>

      {/* Card footer details */}
      <div className="mt-6 pt-4 border-t border-rose-100/50 flex items-center justify-between relative">
        <div className="flex items-center gap-1.5">
          {song.platform === 'spotify' ? <SpotifyIcon /> : <YoutubeIcon />}
          <span className="text-[10px] font-semibold text-slate-400 capitalize">
            {song.platform}
          </span>
        </div>

        <button
          onClick={() => onPlay(song)}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-1 shadow-sm ${
            isPlaying
              ? 'bg-rose-500 text-white animate-pulse'
              : song.isFavorite
              ? 'bg-gradient-to-r from-romantic-gold to-romantic-gold-dark text-white hover:shadow-md hover:from-romantic-gold-dark hover:to-romantic-gold'
              : 'bg-gradient-to-r from-rose-500 to-red-500 text-white hover:shadow-md hover:from-rose-600 hover:to-red-600'
          }`}
        >
          {isPlaying ? '❤️ Tocando agora' : 'Ouvir ❤️'}
        </button>
      </div>

      {/* Badges */}
      {isPlaying ? (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold tracking-wider uppercase shadow-sm flex items-center gap-0.5 select-none pointer-events-none animate-pulse z-10">
          ❤️ Tocando agora
        </div>
      ) : song.isFavorite ? (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-romantic-gold text-white text-[9px] font-bold tracking-wider uppercase shadow-sm flex items-center gap-0.5 select-none pointer-events-none">
          ⭐ Favorita
        </div>
      ) : null}
    </motion.div>
  );
};

export const PlaylistSection: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>(() => {
    return getLocalSongs() ?? DEFAULT_SONGS;
  });

  const [currentPlayingSong, setCurrentPlayingSong] = useState<Song | null>(null);

  const [showIntro, setShowIntro] = useState(false);
  const [introPlayed, setIntroPlayed] = useState(() => {
    return sessionStorage.getItem('playlist_intro_played') === 'true';
  });
  const [typedIntroText, setTypedIntroText] = useState("");
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [formError, setFormError] = useState('');

  // Toast / notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [unlockMessage, setUnlockMessage] = useState<string | null>(null);

  // Scroll reference for player
  const playerRef = useRef<HTMLDivElement | null>(null);

  // ─── Firestore real-time sync ───
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    try {
      const q = query(collection(db, PLAYLIST_COLLECTION), orderBy('addedAt', 'desc'));
      const unsub = onSnapshot(
        q,
        (snap) => {
          const firestoreSongs = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })) as Song[];

          if (firestoreSongs.length > 0) {
            setSongs(firestoreSongs);
            saveLocalSongs(firestoreSongs);
          }
        },
        (err) => {
          console.warn('Playlist Firestore error, using local:', err);
        }
      );
      return unsub;
    } catch {
      // Firestore não disponível, usa localStorage
    }
  }, []);

  // Seed: se o Firestore estiver vazio e temos defaults, enviar para lá
  const hasSeeded = useRef(false);
  useEffect(() => {
    if (!isFirebaseConfigured || hasSeeded.current) return;
    hasSeeded.current = true;

    // Verificar se a collection já tem docs — se sim, não fazer seed
    const q = query(collection(db, PLAYLIST_COLLECTION), orderBy('addedAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      if (snap.empty) {
        // Enviar DEFAULT_SONGS para o Firestore
        DEFAULT_SONGS.forEach((song) => {
          addDoc(collection(db, PLAYLIST_COLLECTION), {
            ...song,
            createdAt: serverTimestamp(),
          }).catch(() => {});
        });
      }
      unsub(); // Cancelar após check
    }, () => { unsub(); });
  }, []);

  // Save to localStorage (fallback para quando Firestore não está configurado)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      saveLocalSongs(songs);
    }
  }, [songs]);

  // Intro typewriter logic
  const introText = "Nossa playlist, meu amor ❤️";
  useEffect(() => {
    if (!showIntro) return;
    let index = 0;
    setTypedIntroText("");
    const timer = setInterval(() => {
      if (index < introText.length) {
        setTypedIntroText(introText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
        setTimeout(() => {
          setShowIntro(false);
        }, 1500);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [showIntro]);

  const handleViewportEnter = () => {
    if (!introPlayed) {
      setShowIntro(true);
      setIntroPlayed(true);
      sessionStorage.setItem('playlist_intro_played', 'true');
    }
  };

  // Play music handler
  const handlePlaySong = (song: Song) => {
    setCurrentPlayingSong(song);

    // Show unlock visual animation banner
    setUnlockMessage("Uma lembrança desbloqueada ❤️");

    // Spawn heart confetti
    const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      shapes: [heart],
      scalar: 1.8,
      colors: ['#fda4af', '#f43f5e', '#e11d48']
    });

    setTimeout(() => {
      setUnlockMessage(null);
    }, 3800);

    // Smooth scroll to the player area
    setTimeout(() => {
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  };

  const handleToggleFavorite = (id: string) => {
    setSongs(prev => {
      const isCurrentlyFav = prev.find(s => s.id === id)?.isFavorite;
      const updated = prev.map(s => {
        if (s.id === id) {
          return { ...s, isFavorite: !isCurrentlyFav };
        }
        if (!isCurrentlyFav) {
          return { ...s, isFavorite: false };
        }
        return s;
      });
      saveLocalSongs(updated);
      return updated;
    });

    // Sync com Firestore
    if (isFirebaseConfigured) {
      const song = songs.find(s => s.id === id);
      if (song) {
        // Desmarcar todos como favorito, marcar o selecionado
        songs.forEach(s => {
          if (s.id === id) {
            updateDoc(doc(db, PLAYLIST_COLLECTION, s.id), { isFavorite: !s.isFavorite }).catch(() => {});
          } else if (s.isFavorite && !song.isFavorite) {
            updateDoc(doc(db, PLAYLIST_COLLECTION, s.id), { isFavorite: false }).catch(() => {});
          }
        });
      }
    }
  };

  const handleDeleteSong = (id: string) => {
    setSongs(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (currentPlayingSong && currentPlayingSong.id === id) {
        setCurrentPlayingSong(null);
      }
      saveLocalSongs(filtered);
      return filtered;
    });

    // Sync com Firestore
    if (isFirebaseConfigured) {
      deleteDoc(doc(db, PLAYLIST_COLLECTION, id)).catch(() => {});
    }
  };

  const handleAddSong = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!songTitle.trim() || !songArtist.trim() || !songUrl.trim()) {
      setFormError('Por favor, preencha todos os campos do formulário. ❤️');
      return;
    }

    const spotifyId = getSpotifyTrackId(songUrl);
    const youtubeId = getYoutubeVideoId(songUrl);

    if (!spotifyId && !youtubeId) {
      setFormError('Insira um link válido do Spotify ou do YouTube. ❤️');
      return;
    }

    const platform = spotifyId ? 'spotify' : 'youtube';

    const newSong: Song = {
      id: `song-${Date.now()}`,
      title: songTitle.trim(),
      artist: songArtist.trim(),
      url: songUrl.trim(),
      platform,
      isFavorite: false,
      addedAt: new Date().toISOString()
    };

    // Adiciona localmente (UI instantânea)
    setSongs(prev => {
      const updated = [newSong, ...prev];
      saveLocalSongs(updated);
      return updated;
    });
    setShowAddModal(false);

    setSongTitle('');
    setSongArtist('');
    setSongUrl('');

    // Sync com Firestore em background
    if (isFirebaseConfigured) {
      addDoc(collection(db, PLAYLIST_COLLECTION), {
        ...newSong,
        createdAt: serverTimestamp(),
      }).then((ref) => {
        // Atualizar o ID do Firestore no documento
        updateDoc(ref, { id: ref.id }).catch(() => {});
      }).catch(() => {});
    }

    // Confetti
    const heart = confetti.shapeFromText({ text: '❤️', scalar: 2 });
    confetti({
      particleCount: 50,
      spread: 50,
      shapes: [heart],
      scalar: 1.8,
      colors: ['#fda4af', '#f43f5e', '#e11d48']
    });

    setToastMessage("Nova memória musical adicionada ❤️");
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Stats
  const totalSongs = songs.length;
  const favoriteSong = songs.find(s => s.isFavorite);
  const lastAddedSong = songs.length > 0
    ? [...songs].sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())[0]
    : null;

  // Custom marquee styling
  const marqueeStyle = `
    @keyframes playlistMarquee {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    .animate-playlist-marquee {
      display: flex;
      width: max-content;
      animation: playlistMarquee 38s linear infinite;
    }
    .animate-playlist-marquee:hover {
      animation-play-state: paused;
    }
  `;

  // Get active embedded player details
  const spotifyTrackId = currentPlayingSong ? getSpotifyTrackId(currentPlayingSong.url) : null;
  const youtubeVideoId = currentPlayingSong ? getYoutubeVideoId(currentPlayingSong.url) : null;

  return (
    <motion.section
      id="playlist"
      onViewportEnter={handleViewportEnter}
      viewport={{ once: true, amount: 0.12 }}
      className="relative py-24 px-4 overflow-hidden bg-gradient-to-b from-[#FFE4E6] via-[#FFF1F2] to-[#FFF5F6] border-t border-b border-rose-100"
    >
      <style dangerouslySetInnerHTML={{ __html: marqueeStyle }} />

      {/* Background Decorators */}
      <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-rose-200/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-10 w-72 h-72 rounded-full bg-yellow-200/10 blur-3xl pointer-events-none" />

      {/* Opening Intro Animation */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#4c0519]/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-6"
          >
            <div className="absolute w-80 h-80 rounded-full bg-rose-500/30 blur-[80px] animate-pulse-slow pointer-events-none" />
            <IntroFloatingHearts />

            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6 }}
              className="max-w-md z-10 flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-400/30 flex items-center justify-center mb-6 shadow-lg">
                <Music className="text-rose-400 animate-bounce" size={28} />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-serif tracking-tight leading-tight select-none">
                {typedIntroText}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ repeat: Infinity, duration: 0.7 }}
                  className="inline-block w-1.5 h-8 ml-1 bg-rose-500 align-middle"
                />
              </h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Playlist Component Container */}
      <motion.div
        animate={{ opacity: showIntro ? 0 : 1, y: showIntro ? 20 : 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-5xl mx-auto"
      >

        {/* SECTION HEADER */}
        <div className="text-center mb-16">
          <span className="text-rose-500 text-xs font-bold uppercase tracking-widest block mb-2 select-none">
            Nossa Trilha Sonora
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-rose-950 tracking-tight font-serif flex items-center justify-center gap-2">
            <Heart size={26} className="text-rose-500 fill-rose-100" />
            Nossa Playlist ❤️
            <Heart size={26} className="text-rose-500 fill-rose-100" />
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-rose-400 to-red-500 mx-auto mt-3 rounded-full" />
          <p className="text-sm sm:text-base text-rose-700/80 font-medium mt-4 max-w-md mx-auto italic select-none">
            "As músicas que me fazem lembrar de você."
          </p>
        </div>

        {/* PHOTO STRIP HEADER */}
        <div className="mb-14">
          <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest block mb-3 text-center sm:text-left select-none">
            📸 Retratos do nosso Amor
          </span>

          <div className="w-full overflow-hidden rounded-2xl glass-rose p-3 shadow-md border border-white/45 relative select-none">
            <div className="animate-playlist-marquee gap-4">
              {/* Set 1 */}
              {CAROUSEL_PHOTOS.map((src, idx) => (
                <div
                  key={`c1-${idx}`}
                  onClick={() => setActivePhoto(src)}
                  className="w-[180px] sm:w-[220px] h-[135px] sm:h-[165px] rounded-xl overflow-hidden shadow-sm hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 flex-shrink-0 cursor-pointer border border-white/50 group"
                >
                  <img
                    src={src}
                    className="w-full h-full object-cover pointer-events-none group-hover:scale-105 transition-transform duration-500"
                    alt={`Carousel photo ${idx + 1}`}
                  />
                </div>
              ))}
              {/* Set 2 */}
              {CAROUSEL_PHOTOS.map((src, idx) => (
                <div
                  key={`c2-${idx}`}
                  onClick={() => setActivePhoto(src)}
                  className="w-[180px] sm:w-[220px] h-[135px] sm:h-[165px] rounded-xl overflow-hidden shadow-sm hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 flex-shrink-0 cursor-pointer border border-white/50 group"
                >
                  <img
                    src={src}
                    className="w-full h-full object-cover pointer-events-none group-hover:scale-105 transition-transform duration-500"
                    alt={`Carousel duplicate photo ${idx + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MIDDLE CONTENT: STATS & ACTION */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 items-stretch">

          {/* STATS AREA ("Momentos musicais") */}
          <div className="md:col-span-2 glass-rose rounded-2xl p-6 border border-white/40 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-rose-950 font-serif font-bold text-lg mb-4 select-none">
                <BarChart3 size={18} className="text-rose-500" />
                <span>Momentos musicais</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Total Songs */}
                <div className="bg-white/50 p-3.5 rounded-xl border border-rose-100/50 flex flex-col justify-center">
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1 select-none">
                    Total músicas
                  </span>
                  <span className="text-2xl font-extrabold text-rose-950 font-serif">
                    {totalSongs}
                  </span>
                </div>

                {/* Favorite Song */}
                <div className="bg-white/50 p-3.5 rounded-xl border border-rose-100/50 flex flex-col justify-center col-span-1 sm:col-span-2">
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1 select-none">
                    Música favorita
                  </span>
                  <span className="text-sm font-bold text-rose-950 truncate font-serif">
                    {favoriteSong ? `${favoriteSong.title} - ${favoriteSong.artist}` : 'Nenhuma selecionada ❤️'}
                  </span>
                </div>
              </div>
            </div>

            {/* Last added song */}
            <div className="mt-4 pt-4 border-t border-rose-100/35 flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-800/70 select-none">Última adicionada:</span>
              <span className="text-xs font-bold text-rose-950 truncate max-w-[200px] sm:max-w-[350px]">
                {lastAddedSong ? `${lastAddedSong.title} - ${lastAddedSong.artist}` : 'Nenhuma'}
              </span>
            </div>
          </div>

          {/* ADD SONG BUTTON BOX */}
          <div className="glass-rose rounded-2xl p-6 border border-white/40 shadow-sm flex flex-col items-center justify-center text-center">
            <h3 className="text-base font-bold text-rose-950 font-serif mb-2 select-none">Quer expandir nossa trilha?</h3>
            <p className="text-xs text-rose-800/80 mb-6 leading-relaxed max-w-[220px] select-none">
              Adicione uma música do Spotify ou YouTube que faça você se lembrar de nós.
            </p>

            <motion.button
              onClick={() => {
                setFormError('');
                setShowAddModal(true);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold text-sm shadow-md hover:shadow-lg focus:outline-none flex items-center gap-1.5 transition-all glow-rose"
            >
              <Plus size={16} />
              Adicionar música ❤️
            </motion.button>
          </div>

        </div>

        {/* EMBEDDED PLAYER AREA: NOW PLAYING */}
        <AnimatePresence>
          {currentPlayingSong && (
            <motion.div
              ref={playerRef}
              initial={{ opacity: 0, height: 0, y: 15 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 15 }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
              className="w-full mb-12 overflow-hidden scroll-mt-24 z-10"
            >
              <div className="w-full glass-rose rounded-3xl p-6 sm:p-8 border border-rose-300/40 shadow-lg relative overflow-hidden ring-1 ring-rose-300/35 glow-rose">
                {/* Floating hearts surrounding the player */}
                <PlayerFloatingHearts />

                <div className="relative z-10">
                  {/* Header Title */}
                  <div className="flex items-center justify-between mb-6 border-b border-rose-100/50 pb-3">
                    <div className="flex items-center gap-2 text-rose-950 font-serif font-bold text-lg select-none">
                      <motion.span
                        animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="inline-block"
                      >
                        🎵
                      </motion.span>
                      <span>Tocando agora</span>
                    </div>
                    {/* Close/Stop button */}
                    <button
                      onClick={() => setCurrentPlayingSong(null)}
                      title="Fechar player"
                      className="w-7 h-7 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center hover:bg-rose-200 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Player Layout Split */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6 sm:gap-8 items-center">
                    
                    {/* Column 1: Album Art and details */}
                    <div className="md:col-span-2 flex flex-col sm:flex-row md:flex-col items-center gap-4 sm:gap-6 text-center sm:text-left md:text-center">
                      
                      {/* Album Art Frame */}
                      <div className="w-36 h-36 flex-shrink-0 rounded-2xl overflow-hidden shadow-lg border-2 border-white/60 bg-rose-50 flex items-center justify-center relative">
                        {youtubeVideoId ? (
                          /* YouTube video thumbnail */
                          <img
                            src={`https://img.youtube.com/vi/${youtubeVideoId}/hqdefault.jpg`}
                            alt={currentPlayingSong.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          /* Spotify spinning vinyl disc artwork animation */
                          <div className="relative w-full h-full flex items-center justify-center bg-[#1e030b]">
                            {/* Vinyl Disc */}
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                              className="w-32 h-32 rounded-full bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 border-4 border-slate-900 flex items-center justify-center overflow-hidden shadow-2xl"
                            >
                              {/* Vinyl grooves */}
                              <div className="w-24 h-24 rounded-full border border-dashed border-slate-800/80 flex items-center justify-center">
                                {/* Center Label */}
                                <div className="w-11 h-11 rounded-full bg-rose-200 border border-slate-900 flex flex-col items-center justify-center p-0.5 text-[7px] text-rose-800 text-center font-bold font-serif leading-none select-none">
                                  <Heart size={8} className="text-rose-500 fill-rose-500 mb-0.5" />
                                  <span className="truncate max-w-[36px]">{currentPlayingSong.title}</span>
                                </div>
                              </div>
                            </motion.div>
                            {/* Needle arm decoration */}
                            <div className="absolute top-1.5 right-1.5 w-10 h-14 pointer-events-none">
                              <svg className="w-full h-full text-slate-400" viewBox="0 0 50 80" fill="none">
                                <path d="M10 10 L32 10 L32 45 L18 60" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                <circle cx="10" cy="10" r="3.5" fill="currentColor" />
                                <rect x="13" y="55" width="10" height="7" rx="1" fill="#f43f5e" transform="rotate(45 15 58)" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Song Details */}
                      <div className="flex-grow">
                        <h3 className="text-xl font-bold text-rose-950 font-serif leading-tight">
                          {currentPlayingSong.title}
                        </h3>
                        <p className="text-sm font-semibold text-rose-700/95 mt-1">
                          {currentPlayingSong.artist}
                        </p>
                        
                        {/* Romantic Message directly under the details */}
                        <p className="text-xs sm:text-sm text-rose-800/80 italic mt-4 font-medium leading-relaxed select-none max-w-[240px] mx-auto md:mx-auto">
                          "Feche os olhos por alguns segundos.
                          Essa música me lembra você. ❤️"
                        </p>
                      </div>

                    </div>

                    {/* Column 2: Embedded Iframe Player */}
                    <div className="md:col-span-3 w-full">
                      {spotifyTrackId && (
                        <iframe
                          src={`https://open.spotify.com/embed/track/${spotifyTrackId}?utm_source=generator`}
                          width="100%"
                          height="352"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="rounded-xl border border-rose-200/50 shadow-md bg-white/40"
                        />
                      )}
                      
                      {youtubeVideoId && (
                        <div className="relative w-full overflow-hidden rounded-xl shadow-md border border-rose-200/50 bg-[#1e030b] aspect-video">
                          <iframe
                            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1`}
                            title={currentPlayingSong.title}
                            className="absolute inset-0 w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SONGS CARDS CONTAINER */}
        <div className="mb-14">
          <AnimatePresence mode="popLayout">
            {songs.length === 0 ? (
              /* EMPTY STATE */
              <motion.div
                key="empty-state"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-rose rounded-3xl p-10 sm:p-14 text-center border border-white/40 shadow-md max-w-xl mx-auto flex flex-col items-center select-none"
              >
                <div className="w-40 h-40 mb-6 relative flex items-center justify-center">
                  <svg className="w-full h-full text-rose-200" viewBox="0 0 200 200" fill="none">
                    <circle cx="100" cy="100" r="75" fill="currentColor" fillOpacity="0.2" className="animate-pulse" />
                    <circle cx="100" cy="100" r="55" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" className="animate-spin-slow" />
                    <circle cx="100" cy="100" r="20" fill="#fda4af" />
                    <circle cx="100" cy="100" r="6" fill="#fff" />
                    <path d="M140 60 L108 95" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="140" cy="60" r="5" fill="#e11d48" />
                    <path d="M70 75 C 67 67, 57 67, 55 75 C 55 83, 70 93, 70 93 C 70 93, 85 83, 85 75 C 83 67, 73 67, 70 75 Z" fill="#f43f5e" className="animate-float" />
                    <path d="M130 125 C 128 120, 122 120, 120 125 C 120 130, 130 137, 130 137 C 130 137, 140 130, 140 125 C 138 120, 132 120, 130 125 Z" fill="#fde047" style={{ animationDelay: '1s' }} className="animate-float" />
                  </svg>
                </div>

                <h3 className="text-xl font-bold text-rose-950 font-serif mb-2">
                  Ainda estamos criando nossa trilha sonora ❤️
                </h3>
                <p className="text-sm text-rose-800/80 max-w-sm">
                  Que tal adicionar a nossa primeira canção e começar a preencher essa caixinha de recordações?
                </p>
              </motion.div>
            ) : (
              /* DYNAMIC CARD GRID */
              <motion.div
                key="songs-grid"
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
              >
                {songs.map((song) => (
                  <SongCard
                    key={song.id}
                    song={song}
                    isPlaying={currentPlayingSong !== null && currentPlayingSong.id === song.id}
                    onPlay={handlePlaySong}
                    onToggleFavorite={handleToggleFavorite}
                    onDelete={handleDeleteSong}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* BOTTOM FINAL MESSAGE */}
        <div className="text-center mt-12 py-6 border-t border-rose-100/50 max-w-xl mx-auto select-none">
          <p className="text-sm sm:text-base font-serif italic font-medium text-rose-800 leading-relaxed">
            "Cada música guarda um momento.<br />
            E eu espero continuar criando novas lembranças com você. ❤️"
          </p>
        </div>

      </motion.div>

      {/* PHOTO ZOOM MODAL */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative max-w-3xl w-full max-h-[85vh] overflow-hidden rounded-2xl glass p-2.5 border border-white/30 shadow-2xl flex items-center justify-center bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActivePhoto(null)}
                className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
              >
                <X size={18} />
              </button>

              <img
                src={activePhoto}
                alt="Foto strip ampliada"
                className="max-w-full max-h-[78vh] object-contain rounded-lg shadow-md pointer-events-none"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD SONG MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddModal(false)}
            className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 to-red-500" />

              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full text-slate-400 hover:text-slate-600 flex items-center justify-center hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="mb-6">
                <h3 className="text-xl font-bold text-rose-950 font-serif flex items-center gap-2 select-none">
                  <Music className="text-rose-500" size={20} />
                  Adicionar nova música
                </h3>
                <p className="text-xs text-rose-800/80 mt-1 select-none">
                  Traga mais ritmo para a nossa história!
                </p>
              </div>

              <form onSubmit={handleAddSong} className="space-y-4">
                {/* Song Title */}
                <div>
                  <label className="block text-xs font-bold text-rose-900 uppercase tracking-wider mb-1 select-none">
                    Nome da música
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: I Just Might"
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 text-sm bg-rose-50/20 text-slate-800"
                  />
                </div>

                {/* Artist */}
                <div>
                  <label className="block text-xs font-bold text-rose-900 uppercase tracking-wider mb-1 select-none">
                    Artista
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Bruno Mars"
                    value={songArtist}
                    onChange={(e) => setSongArtist(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 text-sm bg-rose-50/20 text-slate-800"
                  />
                </div>

                {/* Spotify / YouTube URL */}
                <div>
                  <label className="block text-xs font-bold text-rose-900 uppercase tracking-wider mb-1 select-none">
                    Link Spotify ou YouTube
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://open.spotify.com/... ou https://youtube.com/..."
                    value={songUrl}
                    onChange={(e) => setSongUrl(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-rose-100 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 text-sm bg-rose-50/20 text-slate-800"
                  />
                </div>

                {/* Validation errors */}
                <AnimatePresence>
                  {formError && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs font-semibold text-red-500 select-none"
                    >
                      {formError}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Form Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all focus:outline-none flex items-center justify-center gap-1"
                  >
                    <Heart size={16} className="fill-current animate-pulse" />
                    Adicionar à nossa playlist
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST SUCCESS NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] px-5 py-3 rounded-full bg-slate-900/90 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2 select-none border border-rose-500/20"
          >
            <Sparkles size={16} className="text-yellow-400 fill-yellow-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRANSITION UNLOCKED MEMORY NOTIFICATION */}
      <AnimatePresence>
        {unlockMessage && (
          <motion.div
            initial={{ opacity: 0, y: -45, scale: 0.9, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, y: -45, scale: 0.9, x: '-50%' }}
            className="fixed top-24 left-1/2 z-[130] px-6 py-3 rounded-full bg-rose-600 text-white font-bold text-sm sm:text-base shadow-2xl flex items-center gap-2 select-none border border-rose-400/35"
          >
            <Sparkles size={18} className="text-yellow-300 fill-yellow-300 animate-spin-slow" />
            <span>{unlockMessage}</span>
            <Heart size={16} className="text-white fill-white animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

    </motion.section>
  );
};
