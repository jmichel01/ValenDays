import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Music } from 'lucide-react';

export const MusicPlayer: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => {
        console.log("Audio play blocked by browser or missing file:", err);
      });
      setIsPlaying(true);
      setShowMessage(true);
      // Automatically hide the heart-warming text after 6 seconds, but keep it accessible
      setTimeout(() => {
        setShowMessage(false);
      }, 7000);
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col items-end">
      {/* Hidden Audio element */}
      <audio ref={audioRef} src="/music/musica.m4a" loop />

      {/* Main floating button */}
      <motion.button
        onClick={togglePlay}
        className="glass-rose flex items-center gap-3 px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group focus:outline-none"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Spinning Vinyl Record */}
        <div className="relative w-8 h-8 flex items-center justify-center">
          <motion.div
            className={`w-8 h-8 rounded-full bg-slate-900 border-2 border-rose-300 flex items-center justify-center overflow-hidden shadow-inner ${
              isPlaying ? 'animate-spin-slow' : ''
            }`}
          >
            {/* Vinyl grooves */}
            <div className="w-6 h-6 rounded-full border border-dashed border-slate-700 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-rose-500 border border-slate-900 flex items-center justify-center">
                <div className="w-1 h-1 rounded-full bg-white"></div>
              </div>
            </div>
          </motion.div>
          {isPlaying && (
            <motion.div
              className="absolute -top-1 -right-1 text-rose-500"
              animate={{ y: [-2, -6, -2], opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
            >
              <Music size={12} />
            </motion.div>
          )}
        </div>

        <span className="text-sm font-medium text-rose-700 pr-1 select-none">
          🎵 Nossa música
        </span>

        {/* Volume status indicator */}
        <div className="text-rose-500">
          {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </div>
      </motion.button>

      {/* Speech bubble or notification below the player */}
      <AnimatePresence>
        {(showMessage || isPlaying) && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 8, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            onClick={() => setShowMessage(!showMessage)}
            className="glass-rose max-w-[240px] px-3 py-2 rounded-2xl shadow-md cursor-pointer text-center text-xs text-rose-700 font-medium select-none"
          >
            Toda vez que escuto essa música lembro de você ❤️
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
