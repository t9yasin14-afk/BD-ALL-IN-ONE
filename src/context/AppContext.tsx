import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import type {
  Category,
  DirectoryStats,
  SiteSettings,
  Subcategory,
  UserProfile,
} from '../types/directory';

const BOOKMARKS_STORAGE_KEY = 'bd_saved_website_ids';

function loadSavedBookmarkIds(): Set<number> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id > 0)
    );
  } catch {
    return new Set();
  }
}

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (typeof TRANSLATIONS)['en'];
  settings: SiteSettings | null;
  categories: Category[];
  subcategories: Subcategory[];
  stats: DirectoryStats | null;
  bootLoading: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  bookmarkIds: Set<number>;
  isAdmin: boolean;
  getToken: () => Promise<string | null>;
  refreshBootstrap: () => Promise<void>;
  refreshMe: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toggleBookmark: (websiteId: number) => Promise<boolean>;
  recordVisit: (websiteId: number) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('bd_lang') : null;
    return saved === 'bn' ? 'bn' : 'en';
  });

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [stats, setStats] = useState<DirectoryStats | null>(null);
  const [bootLoading, setBootLoading] = useState(true);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookmarkIds, setBookmarkIds] = useState<Set<number>>(() => loadSavedBookmarkIds());
  const [authLoading, setAuthLoading] = useState(true);

  const setLang = useCallback((nextLang: Lang) => {
    setLangState(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('bd_lang', nextLang);
    }
  }, []);

  const getToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Bootstrap error');
      const data = await res.json();
      setSettings(data.settings);
      setCategories(data.categories ?? []);
      setSubcategories(data.subcategories ?? []);
      setStats(data.stats ?? null);

      if (
        typeof window !== 'undefined' &&
        !window.localStorage.getItem('bd_lang') &&
        (data.settings?.default_language === 'bn' || data.settings?.default_language === 'en')
      ) {
        setLangState(data.settings.default_language);
      }
    } catch (err) {
      console.error('Failed to load bootstrap:', err);
    } finally {
      setBootLoading(false);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      return;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setProfile(null);
        return;
      }
      const data = await res.json();
      setProfile(data.profile ?? null);
    } catch (err) {
      console.error('Failed to sync profile:', err);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await refreshMe();
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [refreshMe]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
    await refreshMe();
  }, [refreshMe]);

  const logout = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify([...bookmarkIds]));
    }
  }, [bookmarkIds]);

  const toggleBookmark = useCallback(
    async (websiteId: number): Promise<boolean> => {
      const nextState = !bookmarkIds.has(websiteId);
      setBookmarkIds((prev) => {
        const next = new Set(prev);
        if (next.has(websiteId)) {
          next.delete(websiteId);
        } else {
          next.add(websiteId);
        }
        return next;
      });
      return nextState;
    },
    [bookmarkIds]
  );

  const recordVisit = useCallback(async (websiteId: number) => {
    try {
      await fetch(`/api/websites/${websiteId}/visit`, { method: 'POST' });
    } catch {
      // Non-blocking
    }
  }, []);

  const isAdmin = Boolean(profile?.roles?.includes('admin'));

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang] as (typeof TRANSLATIONS)['en'],
        settings,
        categories,
        subcategories,
        stats,
        bootLoading,
        firebaseUser,
        profile,
        authLoading,
        bookmarkIds,
        isAdmin,
        getToken,
        refreshBootstrap,
        refreshMe,
        signInWithGoogle,
        logout,
        toggleBookmark,
        recordVisit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
