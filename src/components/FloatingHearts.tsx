import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface Heart {
  id: number;
  size: number;
  left: number;
  duration: number;
  delay: number;
  color: string;
  swayDistance: number;
}

export const FloatingHearts: React.FC = () => {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    // Generate a fixed set of hearts to keep it performant
    const colors = [
      'text-pink-300',
      'text-pink-400',
      'text-rose-300',
      'text-rose-400',
      'text-rose-200',
      'text-red-300',
    ];

    const generatedHearts: Heart[] = Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      size: Math.random() * 24 + 12, // between 12px and 36px
      left: Math.random() * 100, // percentage of screen width
      duration: Math.random() * 15 + 15, // between 15s and 30s
      delay: Math.random() * -20, // negative delay so they start pre-distributed
      color: colors[Math.floor(Math.random() * colors.length)],
      swayDistance: Math.random() * 40 + 20, // sway amount in pixels
    }));

    setHearts(generatedHearts);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-30">
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          className={`absolute bottom-0 ${heart.color} opacity-40`}
          style={{
            left: `${heart.left}%`,
            fontSize: `${heart.size}px`,
          }}
          initial={{ y: '105vh', x: 0 }}
          animate={{
            y: '-10vh',
            x: [0, heart.swayDistance, -heart.swayDistance, 0],
          }}
          transition={{
            y: {
              duration: heart.duration,
              repeat: Infinity,
              ease: 'linear',
              delay: heart.delay,
            },
            x: {
              duration: heart.duration / 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: heart.delay,
            },
          }}
        >
          ❤️
        </motion.div>
      ))}
    </div>
  );
};
