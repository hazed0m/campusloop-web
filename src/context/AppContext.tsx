import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DemoApiService,
  DEMO_PERSONAS,
  resetDemoData,
  switchDemoPersona,
} from '../services/demoApi';
import {
  DEFAULT_CLOUDFLARE_API,
  LiveApiService,
  normalizeBaseUrl,
} from '../services/liveApi';
import type { CampusLoopService } from '../services/types';
import type { UserProfileResponse } from '../types/api';

export type AppMode = 'demo' | 'live';
export type ThemePreference = 'system' | 'dark' | 'light';
export type NavTab =
  | 'map'
  | 'events'
  | 'groups'
  | 'messages'
  | 'stories'
  | 'friends'
  | 'notifications'
  | 'profile';

export interface ToastItem {
  id: string;
  title: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  mode: AppMode;
  token: string | null;
  baseUrl: string;
  user: UserProfileResponse | null;
  loadingAuth: boolean;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  theme: ThemePreference;
  resolvedDark: boolean;
  setTheme: (t: ThemePreference) => void;
  setBaseUrl: (url: string) => void;
  service: CampusLoopService;
  unreadNotifications: number;
  pendingFriendRequests: number;
  refreshVersion: number;
  triggerRefresh: () => void;
  enterDemoMode: (personaUserId?: string) => Promise<void>;
  switchPersona: (userId: string) => Promise<void>;
  resetDemo: () => Promise<void>;
  loginLive: (credentials: string, password: string) => Promise<void>;
  registerLive: (payload: {
    email: string;
    username: string;
    login: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  toast: (title: string, type?: ToastItem['type']) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;
  openCreateEventCoords: { lat: number; lng: number } | null;
  setOpenCreateEventCoords: (coords: { lat: number; lng: number } | null) => void;
  isCreateEventOpen: boolean;
  setIsCreateEventOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  activeChannelId: number | null;
  setActiveChannelId: (id: number | null) => void;
}

const STORAGE_MODE = 'campusloop_mode_v1';
const STORAGE_TOKEN = 'campusloop_token_v1';
const STORAGE_BASE_URL = 'campusloop_base_url_v1';
const STORAGE_THEME = 'campusloop_theme_v1';

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode>(
    () => (localStorage.getItem(STORAGE_MODE) as AppMode) || 'demo'
  );
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_TOKEN));
  const [baseUrl, setBaseUrlState] = useState<string>(
    () => localStorage.getItem(STORAGE_BASE_URL) || DEFAULT_CLOUDFLARE_API
  );
  const [theme, setThemeState] = useState<ThemePreference>(
    () => (localStorage.getItem(STORAGE_THEME) as ThemePreference) || 'dark'
  );
  const [systemDark, setSystemDark] = useState<boolean>(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true
  );
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<NavTab>('map');
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [pendingFriendRequests, setPendingFriendRequests] = useState(0);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Cross-page navigation/modal state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [openCreateEventCoords, setOpenCreateEventCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeChannelId, setActiveChannelId] = useState<number | null>(null);

  const tokenRef = useRef(token);
  tokenRef.current = token;
  const baseUrlRef = useRef(baseUrl);
  baseUrlRef.current = baseUrl;

  const demoService = useMemo(() => new DemoApiService(), []);
  const liveService = useMemo(
    () => new LiveApiService(() => baseUrlRef.current, () => tokenRef.current),
    []
  );

  const service = mode === 'demo' ? demoService : liveService;

  const resolvedDark = theme === 'system' ? systemDark : theme === 'dark';

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedDark);
  }, [resolvedDark]);

  const setTheme = useCallback((t: ThemePreference) => {
    setThemeState(t);
    localStorage.setItem(STORAGE_THEME, t);
  }, []);

  const setBaseUrl = useCallback((url: string) => {
    const normalized = normalizeBaseUrl(url);
    setBaseUrlState(normalized);
    localStorage.setItem(STORAGE_BASE_URL, normalized);
  }, []);

  const toast = useCallback((title: string, type: ToastItem['type'] = 'info') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, title, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshVersion((v) => v + 1);
  }, []);

  const refreshBadges = useCallback(async (svc: CampusLoopService) => {
    try {
      const [unread, incoming] = await Promise.all([
        svc.getUnreadNotificationsCount().catch(() => 0),
        svc.getIncomingFriendRequests().catch(() => []),
      ]);
      setUnreadNotifications(unread);
      setPendingFriendRequests(incoming.length);
    } catch {
      // ignore badge fetch errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (mode === 'live' && !tokenRef.current) {
      setUser(null);
      return;
    }
    const profile = await service.getMyProfile();
    setUser(profile);
    await refreshBadges(service);
  }, [mode, service, refreshBadges]);

  // Initial bootstrap: only auto-load if user already has a session token
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (token) {
          const activeSvc = mode === 'demo' ? demoService : liveService;
          const profile = await activeSvc.getMyProfile();
          if (!cancelled) {
            setUser(profile);
            await refreshBadges(activeSvc);
          }
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(STORAGE_TOKEN);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoadingAuth(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user) {
      refreshBadges(service);
    }
  }, [refreshVersion, user, service, refreshBadges]);

  const enterDemoMode = useCallback(
    async (personaUserId?: string) => {
      const targetId = personaUserId || DEMO_PERSONAS[0].userId;
      switchDemoPersona(targetId);
      const demoToken = `demo-jwt-${targetId}`;
      localStorage.setItem(STORAGE_MODE, 'demo');
      localStorage.setItem(STORAGE_TOKEN, demoToken);
      tokenRef.current = demoToken;
      setMode('demo');
      setToken(demoToken);
      const profile = await demoService.getMyProfile();
      setUser(profile);
      await refreshBadges(demoService);
      triggerRefresh();
      toast(`Signed into Demo Sandbox as ${profile.fullName}`, 'success');
    },
    [demoService, refreshBadges, triggerRefresh, toast]
  );

  const switchPersona = useCallback(
    async (userId: string) => {
      const profile = switchDemoPersona(userId);
      const demoToken = `demo-jwt-${userId}`;
      localStorage.setItem(STORAGE_TOKEN, demoToken);
      tokenRef.current = demoToken;
      setToken(demoToken);
      setUser(profile);
      setSelectedEventId(null);
      await refreshBadges(demoService);
      triggerRefresh();
      toast(`Switched persona to ${profile.fullName}`, 'info');
    },
    [demoService, refreshBadges, triggerRefresh, toast]
  );

  const resetDemo = useCallback(async () => {
    resetDemoData();
    const profile = await demoService.getMyProfile();
    setUser(profile);
    await refreshBadges(demoService);
    triggerRefresh();
    toast('Demo data reset to clean initial state', 'success');
  }, [demoService, refreshBadges, triggerRefresh, toast]);

  const loginLive = useCallback(
    async (credentials: string, password: string) => {
      localStorage.setItem(STORAGE_MODE, 'live');
      setMode('live');
      const res = await liveService.login({ credentials, password });
      localStorage.setItem(STORAGE_TOKEN, res.token);
      tokenRef.current = res.token;
      setToken(res.token);
      const profile = await liveService.getMyProfile();
      setUser(profile);
      await refreshBadges(liveService);
      triggerRefresh();
      toast(`Welcome back, ${profile.fullName || profile.username}!`, 'success');
    },
    [liveService, refreshBadges, triggerRefresh, toast]
  );

  const registerLive = useCallback(
    async (payload: { email: string; username: string; login: string; password: string }) => {
      localStorage.setItem(STORAGE_MODE, 'live');
      setMode('live');
      await liveService.register({
        provider: 'LOCAL',
        email: payload.email,
        username: payload.username,
        login: payload.login,
        password: payload.password,
        passwordConf: payload.password,
      });
      const res = await liveService.login({
        credentials: payload.login || payload.email,
        password: payload.password,
      });
      localStorage.setItem(STORAGE_TOKEN, res.token);
      tokenRef.current = res.token;
      setToken(res.token);
      const profile = await liveService.getMyProfile();
      setUser(profile);
      await refreshBadges(liveService);
      triggerRefresh();
      toast('Account created & signed in!', 'success');
    },
    [liveService, refreshBadges, triggerRefresh, toast]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN);
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    setSelectedEventId(null);
    setActiveChannelId(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        mode,
        token,
        baseUrl,
        user,
        loadingAuth,
        activeTab,
        setActiveTab,
        theme,
        resolvedDark,
        setTheme,
        setBaseUrl,
        service,
        unreadNotifications,
        pendingFriendRequests,
        refreshVersion,
        triggerRefresh,
        enterDemoMode,
        switchPersona,
        resetDemo,
        loginLive,
        registerLive,
        logout,
        refreshUser,
        toast,
        toasts,
        dismissToast,
        selectedEventId,
        setSelectedEventId,
        openCreateEventCoords,
        setOpenCreateEventCoords,
        isCreateEventOpen,
        setIsCreateEventOpen,
        isSearchOpen,
        setIsSearchOpen,
        activeChannelId,
        setActiveChannelId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
