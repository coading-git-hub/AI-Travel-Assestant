'use client';
import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

// Define the shape of the plan data
export interface PlanData {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  preferences?: string;
}

interface PlanContextType {
  plan: PlanData | null;
  setPlan: (plan: PlanData) => void;
}

const PlanContext = createContext<PlanContextType | undefined>(undefined);

export const usePlan = () => {
  const context = useContext(PlanContext);
  if (!context) {
    throw new Error('usePlan must be used within a PlanProvider');
  }
  return context;
};

export const PlanProvider = ({ children }: { children: ReactNode }) => {
  const [plan, setPlan] = useState<PlanData | null>(null);
  return (
    <PlanContext.Provider value={{ plan, setPlan }}>
      {children}
    </PlanContext.Provider>
  );
};

// Auth context for demo login/logout
interface User {
  name: string;
  email: string;
  image?: string; // optional profile image
}
interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const AUTH_STORAGE_KEY = 'ai_trawell_user';

const readStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    const stored = readStoredUser();
    if (stored) {
      setUser(stored);
      setIsLoggedIn(true);
    }
  }, []);

  const login = (user: User) => {
    setUser(user);
    setIsLoggedIn(true);
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage errors (private mode, quota exceeded, etc.)
    }
  };
  const logout = () => {
    setUser(null);
    setIsLoggedIn(false);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };
  const value = useMemo(() => ({ isLoggedIn, user, login, logout }), [isLoggedIn, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 