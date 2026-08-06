import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserAccount {
  uid: 'michel' | 'larissa';
  username: string;
  name: string;
  displayName: string;
  partnerName: string;
  role: 'admin' | 'user';
  email: string;
  photoURL: string | null;
  avatarBg: string;
}

export const USERS: Record<string, UserAccount & { password: '123' | '67' }> = {
  michel: {
    uid: 'michel',
    username: 'michel',
    password: '123',
    name: 'Michel',
    displayName: 'Michel',
    partnerName: 'Larissa',
    role: 'admin',
    email: 'michel@valendays.app',
    photoURL: null,
    avatarBg: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  },
  larissa: {
    uid: 'larissa',
    username: 'larissa',
    password: '67',
    name: 'Larissa',
    displayName: 'Larissa',
    partnerName: 'Michel',
    role: 'user',
    email: 'larissa@valendays.app',
    photoURL: null,
    avatarBg: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  },
};

interface AuthContextValue {
  user: UserAccount | null;
  profile: { name: string; email: string; photoURL: string | null } | null;
  loading: boolean;
  isAuthorized: boolean;
  login: (username: string, password: string) => boolean;
  loginAs: (accountKey: 'michel' | 'larissa') => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('vd_active_user');
    if (saved && (saved === 'michel' || saved === 'larissa')) {
      const u = USERS[saved];
      const { password, ...userWithoutPass } = u;
      return userWithoutPass;
    }
    // Default to Larissa for instant preview if not set
    const { password, ...defaultUser } = USERS.larissa;
    return defaultUser;
  });

  const [loading] = useState(false);

  const login = (username: string, password: string): boolean => {
    const u = Object.values(USERS).find(
      (acc) => acc.username.toLowerCase() === username.trim().toLowerCase() && acc.password === password.trim()
    );
    if (u) {
      const { password: _, ...userWithoutPass } = u;
      setUser(userWithoutPass);
      localStorage.setItem('vd_active_user', u.uid);
      return true;
    }
    return false;
  };

  const loginAs = (accountKey: 'michel' | 'larissa') => {
    const u = USERS[accountKey];
    if (u) {
      const { password: _, ...userWithoutPass } = u;
      setUser(userWithoutPass);
      localStorage.setItem('vd_active_user', u.uid);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vd_active_user');
  };

  const profile = user ? { name: user.name, email: user.email, photoURL: user.photoURL } : null;

  return (
    <AuthContext.Provider value={{ user, profile, loading: false, isAuthorized: true, login, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
