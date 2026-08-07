import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Images, Mail, Timer, List, Flower2, Sparkles, Gift, Sun, Moon, Heart } from 'lucide-react';
import { useAuth } from '../shared/contexts/AuthContext';

const modules = [
  {
    to: '/fase2/galeria',
    label: 'Galeria',
    emoji: '📸',
    icon: Images,
    description: 'Fotos e vídeos dos nossos momentos',
    color: 'from-violet-500/20 to-purple-500/10',
    border: 'border-violet-500/20',
    iconColor: 'text-violet-400',
  },
  {
    to: '/fase2/bucket',
    label: 'Bucket List',
    emoji: '✨',
    icon: List,
    description: 'Sonhos que queremos realizar',
    color: 'from-emerald-500/20 to-teal-500/10',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    to: '/fase2/jardim',
    label: 'Nosso Jardim',
    emoji: '🌸',
    icon: Flower2,
    description: 'Uma flor por dia, um amor que cresce',
    color: 'from-pink-500/20 to-fuchsia-500/10',
    border: 'border-pink-500/20',
    iconColor: 'text-pink-400',
  },
  {
    to: '/fase2/motivo',
    label: 'Motivo do Dia',
    emoji: '💝',
    icon: Sparkles,
    description: 'Por que eu te amo hoje',
    color: 'from-red-500/20 to-rose-500/10',
    border: 'border-red-500/20',
    iconColor: 'text-red-400',
  },
  {
    to: '/fase2/surpresas',
    label: 'Caixa de Surpresas',
    emoji: '🎁',
    icon: Gift,
    description: 'Presentes escondidos para abrir',
    color: 'from-sky-500/20 to-blue-500/10',
    border: 'border-sky-500/20',
    iconColor: 'text-sky-400',
  },
  {
    to: '/fase2/bom-dia',
    label: 'Bom Dia',
    emoji: '☀️',
    icon: Sun,
    description: 'Começar o dia com carinho',
    color: 'from-yellow-500/20 to-amber-500/10',
    border: 'border-yellow-500/20',
    iconColor: 'text-yellow-400',
  },
  {
    to: '/fase2/boa-noite',
    label: 'Boa Noite',
    emoji: '🌙',
    icon: Moon,
    description: 'Terminar o dia com amor',
    color: 'from-indigo-500/20 to-violet-500/10',
    border: 'border-indigo-500/20',
    iconColor: 'text-indigo-400',
  },
  {
    to: '/fase2/sudoku',
    label: 'Sudoku',
    emoji: '🧩',
    icon: ({ size, className }: { size: number; className?: string }) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className={className}
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="9" y1="3" x2="9" y2="21" />
        <line x1="15" y1="3" x2="15" y2="21" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="3" y1="15" x2="21" y2="15" />
      </svg>
    ),
    description: 'O sudoku foi porque você é viciada! 🧩',
    color: 'from-cyan-500/20 to-sky-500/10',
    border: 'border-cyan-500/20',
    iconColor: 'text-cyan-400',
  },
];

const Phase2Dashboard: React.FC = () => {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const name = profile?.name ?? user?.displayName ?? 'você';

  return (
    <div className="max-w-5xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <motion.div
          className="flex justify-center mb-6"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        >
          <div className="relative">
            <motion.div
              className="w-24 h-24 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Heart className="text-rose-400 fill-rose-400" size={40} />
            </motion.div>
            <motion.div
              className="absolute -top-1 -right-1 text-xl"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              ✨
            </motion.div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-bold text-white mb-3 font-serif"
        >
          {user?.uid === 'michel' ? 'Painel do Michel (Admin) 👑' : 'Bem-vinda ao nosso cantinho, Larissa! ❤️'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-white/50 text-base max-w-md mx-auto leading-relaxed mb-6"
        >
          {user?.uid === 'michel'
            ? 'Olá, Michel. Aqui está o espaço compartilhado de vocês dois — com todas as mensagens, surpresas e memórias.'
            : 'Olá, meu Amor. Aqui está o nosso espaço exclusivo — cheio de carinho, memórias e sonhos.'}
        </motion.p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-medium text-xs shadow-lg hover:shadow-xl transition-all"
          >
            <Heart size={14} className="fill-white" />
            Voltar para a Fase 1 (Site Inicial)
          </motion.button>

          {user?.uid === 'michel' && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              onClick={async () => {
                if (window.confirm('Tem certeza que deseja limpar as fotos, flores e dados de teste para apresentar o site limpo para a Larissa?')) {
                  const { resetAllSiteData } = await import('../firebase/resetData');
                  await resetAllSiteData();
                  const { toast } = await import('sonner');
                  toast.success('Site limpo com sucesso! Prontinho para apresentar para a Larissa. ❤️');
                  setTimeout(() => window.location.reload(), 1200);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white/70 hover:text-white font-medium text-xs transition-all"
            >
              🧹 Limpar Fotos & Dados de Teste
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Modules Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod, idx) => (
          <motion.button
            key={mod.to}
            onClick={() => navigate(mod.to)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + idx * 0.05, duration: 0.4 }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`relative p-5 rounded-2xl bg-gradient-to-br ${mod.color} border ${mod.border} backdrop-blur-sm text-left transition-all duration-200 group overflow-hidden`}
          >
            {/* Subtle glow on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/[0.02] rounded-2xl" />

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="text-3xl">{mod.emoji}</div>
                <mod.icon size={18} className={`${mod.iconColor} opacity-60`} />
              </div>
              <h3 className="text-white font-semibold text-base mb-1">{mod.label}</h3>
              <p className="text-white/40 text-xs leading-relaxed">{mod.description}</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-center mt-12 text-white/20 text-xs"
      >
        ❤️ Feito com todo amor do mundo
      </motion.div>
    </div>
  );
};

export default Phase2Dashboard;
