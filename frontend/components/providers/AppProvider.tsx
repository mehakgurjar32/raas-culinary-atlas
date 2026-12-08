'use client';

import { MotionConfig } from 'framer-motion';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { apiFetch, setClientToken } from '@/lib/api';
import { SupportedLanguage, translateUi } from '@/lib/i18n';
import { AppearanceMode, getThemePalette, ThemeId } from '@/lib/themes';
import { AuthUser, CartType } from '@/types';

interface AppContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  cart: CartType | null;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  appearance: AppearanceMode;
  setAppearance: (mode: AppearanceMode) => void;
  resolvedMode: 'light' | 'dark';
  refreshUser: () => Promise<void>;
  refreshCart: () => Promise<void>;
  logout: () => Promise<void>;
  setAuthSession: (token: string, user: AuthUser) => Promise<void>;
  swaadOpen: boolean;
  setSwaadOpen: (open: boolean) => void;
  liveNotification: { title: string; message: string } | null;
  dismissNotification: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartType | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [themeId, setThemeIdState] = useState<ThemeId>('royal-heritage');
  const [appearance, setAppearanceState] = useState<AppearanceMode>('light');
  const [resolvedMode, setResolvedMode] = useState<'light' | 'dark'>('light');
  const [swaadOpen, setSwaadOpen] = useState(false);
  const [liveNotification, setLiveNotification] = useState<{ title: string; message: string } | null>(null);

  // Hydrate persisted theme & appearance on client
  useEffect(() => {
    const savedTheme = (localStorage.getItem('raas_theme') as ThemeId) || 'royal-heritage';
    const savedMode = (localStorage.getItem('raas_appearance') as AppearanceMode) || 'light';
    setThemeIdState(savedTheme);
    setAppearanceState(savedMode);
  }, []);

  // Apply CSS custom properties for active Theme + Light/Dark Mode
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const computeAndApply = () => {
      const effective: 'light' | 'dark' =
        appearance === 'system' ? (mq.matches ? 'dark' : 'light') : appearance;
      setResolvedMode(effective);
      const palette = getThemePalette(themeId);
      const vars = effective === 'dark' ? palette.dark : palette.light;
      const root = document.documentElement;
      root.setAttribute('data-theme', themeId);
      root.setAttribute('data-mode', effective);
      Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    };

    computeAndApply();
    mq.addEventListener('change', computeAndApply);
    return () => mq.removeEventListener('change', computeAndApply);
  }, [themeId, appearance]);

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    localStorage.setItem('raas_theme', id);
    if (id === 'midnight-maharaja' && appearance === 'light') {
      // Midnight Maharaja feels best in dark mode by default if coming from default light
      setAppearance('dark');
    }
  };

  const setAppearance = (mode: AppearanceMode) => {
    setAppearanceState(mode);
    localStorage.setItem('raas_appearance', mode);
  };

  const refreshCart = useCallback(async () => {
    try {
      const c = await apiFetch<CartType>('/orders/cart');
      setCart(c);
    } catch {
      setCart(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: AuthUser }>('/auth/me');
      setUser(data.user);
      if (data.user.preferredLanguage === 'hi') setLanguage('hi');
      await refreshCart();
    } catch {
      setUser(null);
      setCart(null);
    } finally {
      setAuthLoading(false);
    }
  }, [refreshCart]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!user) return;
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const socket: Socket = io(socketUrl, { withCredentials: true });
    socket.emit('join:user', user.id || user._id);

    socket.on('notification:new', (payload: { notification?: { title: string; message: string } }) => {
      if (payload?.notification) {
        setLiveNotification({
          title: payload.notification.title,
          message: payload.notification.message,
        });
      }
    });

    socket.on('order:status_updated', (payload: { orderNumber?: string; status?: string }) => {
      setLiveNotification({
        title: `Order ${payload.orderNumber || ''} Updated`,
        message: `Status changed to ${(payload.status || '').replace(/_/g, ' ')}.`,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const setAuthSession = async (token: string, nextUser: AuthUser) => {
    setClientToken(token);
    setUser(nextUser);
    await refreshCart();
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setClientToken(null);
    setUser(null);
    setCart(null);
  };

  const t = useCallback((key: string) => translateUi(language, key), [language]);

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          user,
          authLoading,
          cart,
          language,
          setLanguage,
          t,
          themeId,
          setThemeId,
          appearance,
          setAppearance,
          resolvedMode,
          refreshUser,
          refreshCart,
          logout,
          setAuthSession,
          swaadOpen,
          setSwaadOpen,
          liveNotification,
          dismissNotification: () => setLiveNotification(null),
        }}
      >
        {children}
        {liveNotification && (
          <div className="fixed bottom-24 right-6 z-50 max-w-sm rounded-2xl border border-[var(--raas-gold)] bg-[var(--raas-surface)] p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-base font-bold text-[var(--raas-heading)]">
                  {liveNotification.title}
                </p>
                <p className="text-xs text-[var(--raas-ink-muted)] mt-0.5">{liveNotification.message}</p>
              </div>
              <button
                onClick={() => setLiveNotification(null)}
                className="text-xs text-[var(--raas-heading)] hover:underline"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
