import React, { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'citizen' | 'officer' | 'admin';

export interface AppUser {
  uid: string;
  email: string | null;
  role: UserRole;
  name: string;
  phone?: string;
  ward?: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  loginDemo: (role: UserRole) => void;
  loginCustom: (details: { name: string; email: string; role: UserRole; phone?: string; ward?: string }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('demo_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('demo_user');
      }
    }
    setLoading(false);
  }, []);

  const loginDemo = (role: UserRole) => {
    const demoUsers: Record<UserRole, AppUser> = {
      citizen: { uid: 'demo-citizen-1', email: 'citizen@demo.com', role: 'citizen', name: 'Demo Citizen', ward: 'Ward 12, West Zone' },
      officer: { uid: 'demo-officer-1', email: 'officer@demo.com', role: 'officer', name: 'Officer Raj Kumar', ward: 'Ward 12, West Zone' },
      admin: { uid: 'demo-admin-1', email: 'admin@demo.com', role: 'admin', name: 'Demo Admin', ward: 'Central Command' },
    };
    const selected = demoUsers[role];
    localStorage.setItem('demo_user', JSON.stringify(selected));
    setUser(selected);
  };

  const loginCustom = (details: { name: string; email: string; role: UserRole; phone?: string; ward?: string }) => {
    const newUser: AppUser = {
      uid: `user-${Date.now()}`,
      name: details.name.trim(),
      email: details.email.trim() || null,
      role: details.role,
      phone: details.phone?.trim(),
      ward: details.ward?.trim() || 'Ward 12, Civic Zone',
    };
    localStorage.setItem('demo_user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('demo_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginDemo, loginCustom, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
