import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../shared/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Heart, Lock, User, KeyRound, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const LoginPage: React.FC = () => {
  const { login, loginAs } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Preencha o usuário e a senha.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const success = login(username, password);
      setIsLoading(false);

      if (success) {
        toast.success(`Bem-vindo(a)! ❤️`);
        navigate('/fase2');
      } else {
        toast.error('Usuário ou senha incorretos.');
      }
    }, 400);
  };

  const handleQuickLogin = (account: 'michel' | 'larissa') => {
    loginAs(account);
    toast.success(`Entrando como ${account === 'michel' ? 'Michel (Admin)' : 'Larissa'} ❤️`);
    navigate('/fase2');
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Glow background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-rose-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Floating hearts */}
      {Array.from({ length: 10 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-rose-500/10 pointer-events-none select-none text-2xl"
          style={{
            left: `${10 + (i * 9) % 80}%`,
            top: `${10 + (i * 13) % 80}%`,
          }}
          animate={{ y: [0, -25, 0], opacity: [0.05, 0.2, 0.05] }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        >
          ❤️
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 sm:p-10 shadow-2xl">
          {/* Top Heart Icon */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-500/20 to-pink-500/10 border border-rose-500/30 flex items-center justify-center shadow-lg"
            >
              <Heart className="text-rose-400 fill-rose-400" size={38} />
            </motion.div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2 font-serif">
              Nosso Cantinho ❤️
            </h1>
            <p className="text-white/50 text-sm leading-relaxed">
              Digite suas credenciais para acessar o nosso espaço exclusivo.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div>
              <label className="text-white/60 text-xs font-medium block mb-1.5 pl-1">
                Usuário
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ex: michel ou larissa"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-rose-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-white/60 text-xs font-medium block mb-1.5 pl-1">
                Senha
              </label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha secreta"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-rose-500/50 transition-colors"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-semibold rounded-2xl py-3.5 px-6 shadow-lg shadow-rose-500/20 transition-all duration-200 disabled:opacity-60"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLoading ? 'Entrando...' : 'Entrar no Cantinho'}
              <ArrowRight size={18} />
            </motion.button>
          </form>

          {/* Quick Access Buttons */}
          <div className="pt-6 border-t border-white/10 text-center">
            <p className="text-white/40 text-xs font-medium mb-3">Acesso Rápido de 1 Clique:</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickLogin('michel')}
                className="flex items-center justify-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-300 rounded-xl py-2.5 px-3 text-xs font-medium transition-all"
              >
                <ShieldCheck size={14} />
                Michel (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('larissa')}
                className="flex items-center justify-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 rounded-xl py-2.5 px-3 text-xs font-medium transition-all"
              >
                <Sparkles size={14} />
                Larissa ❤️
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
