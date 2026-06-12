import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const LiveCounter: React.FC = () => {
  const startDate = new Date('2026-04-18T00:00:00');
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const difference = now.getTime() - startDate.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const timeBlocks = [
    { label: 'Dias', value: timeLeft.days },
    { label: 'Horas', value: timeLeft.hours },
    { label: 'Minutos', value: timeLeft.minutes },
    { label: 'Segundos', value: timeLeft.seconds }
  ];

  return (
    <div className="w-full max-w-lg mx-auto text-center px-4 py-8">
      <h3 className="text-sm font-semibold text-rose-500 uppercase tracking-widest mb-4">
        Nossa Linha do Tempo
      </h3>
      <p className="text-base font-medium text-rose-800 mb-6">
        Estamos criando memórias desde 18 de abril de 2026 ❤️
      </p>
      
      <div className="grid grid-cols-4 gap-2 sm:gap-4 justify-center">
        {timeBlocks.map((block, idx) => (
          <motion.div
            key={block.label}
            className="glass-rose rounded-xl py-3 px-1 sm:px-3 flex flex-col justify-center items-center shadow-md relative overflow-hidden group"
            whileHover={{ y: -5, scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1, duration: 0.5 }}
          >
            {/* Subtle glow effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-rose-200/20 to-yellow-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            <span className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-red-600 font-mono">
              {String(block.value).padStart(2, '0')}
            </span>
            <span className="text-[10px] sm:text-xs font-semibold text-rose-500 uppercase tracking-wider mt-1 select-none">
              {block.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
