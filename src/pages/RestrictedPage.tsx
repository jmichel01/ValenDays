import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Heart, ShieldX, ArrowLeft } from 'lucide-react';
import { useAuth } from '../shared/contexts/AuthContext';

const RestrictedPage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleBack = async () => {
    await logout();
    navigate('/fase2/login');
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-md w-full text-center"
      >
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-10 shadow-2xl">
          <motion.div
            className="flex justify-center mb-6"
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="w-20 h-20 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
              <ShieldX className="text-rose-400" size={36} />
            </div>
          </motion.div>

          <h1 className="text-2xl font-bold text-white mb-3 font-serif">
            Acesso restrito ❤️
          </h1>
          <p className="text-white/50 text-sm leading-relaxed mb-4">
            Esse espaço foi criado exclusivamente para Michel e Larissa.
          </p>
          <p className="text-white/30 text-xs mb-8">
            Apenas as duas contas autorizadas podem acessar essa área especial.
          </p>

          <div className="flex items-center justify-center gap-2 text-rose-400/60 text-xs mb-8">
            <Heart size={12} className="fill-rose-400/60" />
            <span>Feito com amor para vocês dois</span>
            <Heart size={12} className="fill-rose-400/60" />
          </div>

          <motion.button
            onClick={handleBack}
            className="flex items-center justify-center gap-2 mx-auto text-white/40 hover:text-white/70 text-sm transition-colors"
            whileHover={{ x: -2 }}
          >
            <ArrowLeft size={16} />
            Voltar ao login
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default RestrictedPage;
