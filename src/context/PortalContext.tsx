import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_SITE_SETTINGS, SAMPLE_GAMES } from '../data/catalogSeeds';
import {
  fetchCategories,
  fetchPublishedGames,
  fetchSiteSettings,
} from '../services/firestoreService';
import type { Category, Game, SiteSettings } from '../types';

interface PortalContextValue {
  games: Game[];
  categories: Category[];
  siteSettings: SiteSettings;
  loading: boolean;
  fromFirestore: boolean;
  reloadPortal: () => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [games, setGames] = useState<Game[]>(SAMPLE_GAMES as Game[]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES as Category[]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS as SiteSettings
  );
  const [loading, setLoading] = useState(true);
  const [fromFirestore, setFromFirestore] = useState(false);

  const reloadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, gameRes, settingsRes] = await Promise.all([
        fetchCategories(),
        fetchPublishedGames({ maxCount: 300, sortBy: 'popular' }),
        fetchSiteSettings(),
      ]);
      setCategories(catRes.categories);
      setGames(gameRes.games);
      setSiteSettings(settingsRes);
      setFromFirestore(gameRes.fromFirestore || catRes.fromFirestore);
    } catch {
      // Keep default fallback catalog if network fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadPortal();
  }, [reloadPortal]);

  return (
    <PortalContext.Provider
      value={{
        games,
        categories,
        siteSettings,
        loading,
        fromFirestore,
        reloadPortal,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
