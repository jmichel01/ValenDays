import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Images, Mail, Timer, List, Flower2, Sparkles,
  Gift, Sun, Moon, LogOut, Menu, User
} from 'lucide-react';
import { useAuth } from '../shared/contexts/AuthContext';
import { useNotification } from '../shared/hooks/useNotification';
import { toast } from 'sonner';

const navItems = [
  { to: '/fase2', label: 'Início', icon: Heart, end: true },
  { to: '/fase2/galeria', label: 'Galeria', icon: Images },
  { to: '/fase2/bucket', label: 'Bucket List', icon: List },
  { to: '/fase2/jardim', label: 'Jardim', icon: Flower2 },
  { to: '/fase2/motivo', label: 'Motivo do Dia', icon: Sparkles },
  { to: '/fase2/surpresas', label: 'Surpresas', icon: Gift },
  { to: '/fase2/bom-dia', label: 'Bom Dia', icon: Sun },
  { to: '/fase2/boa-noite', label: 'Boa Noite', icon: Moon },
] as const;

const Phase2Layout: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  useNotification();

  const handleLogout = async () => {
    await logout();
    toast.success('Até logo! ❤️');
    navigate('/');
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div
          onClick={() => navigate('/')}
          className="flex items-center gap-3 cursor-pointer group hover:opacity-90 transition-opacity"
          title="Voltar para a Fase 1"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-9 h-9 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 group-hover:border-rose-500/50"
          >
            <Heart className="text-rose-400 fill-rose-400" size={16} />
          </motion.div>
          <div>
            <p className="text-white font-semibold text-sm leading-none group-hover:text-rose-300 transition-colors">Fase 2</p>
            <p className="text-white/40 text-xs mt-0.5 flex items-center gap-1">
              <span>← Voltar à Fase 1</span>
            </p>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={'end' in item ? item.end : undefined}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-rose-500/15 text-rose-300 border border-rose-500/20'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={16} className={isActive ? 'text-rose-400' : ''} />
                {item.label}
              </>
            )}
          </NavLink>
        ))}

        <div className="pt-3 mt-3 border-t border-white/5">
          <NavLink
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all duration-200"
          >
            <Heart size={15} className="text-rose-400 fill-rose-400" />
            ❤️ Voltar para a Fase 1
          </NavLink>
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/5 bg-white/[0.01]">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-9 h-9 rounded-full border flex items-center justify-center font-bold text-xs ${
            user?.uid === 'michel'
              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
          }`}>
            {user?.name?.[0] ?? '?'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-white font-medium text-xs truncate">{user?.name}</p>
            </div>
            <p className="text-white/30 text-[11px] truncate">
              Parceiro(a): <span className="text-rose-300">{user?.partnerName}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/5">
          <button
            onClick={() => {
              const other = user?.uid === 'michel' ? 'larissa' : 'michel';
              navigate('/fase2/login');
              toast.info(`Para entrar como ${other === 'michel' ? 'Michel' : 'Larissa'}, use o formulário de login.`);
            }}
            className="text-white/40 hover:text-white text-[11px] py-1 px-2 rounded hover:bg-white/5 transition-all"
          >
            Trocar Conta
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-white/30 hover:text-rose-400 text-[11px] py-1 px-2 rounded hover:bg-rose-500/10 transition-all"
          >
            <LogOut size={12} />
            Sair
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-white/[0.02] border-r border-white/5 fixed left-0 top-0 bottom-0 z-40">
        <NavContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 bg-[#09090B] border-r border-white/10 lg:hidden"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#09090B]/80 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer group"
            title="Voltar para a Fase 1"
          >
            <Heart className="text-rose-400 fill-rose-400" size={16} />
            <span className="text-white font-semibold text-sm group-hover:text-rose-300">Fase 2 (← Fase 1)</span>
          </div>
          <div className="w-9" />
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Phase2Layout;
