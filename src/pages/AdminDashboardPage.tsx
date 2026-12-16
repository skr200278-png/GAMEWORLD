import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FolderPlus,
  LayoutDashboard,
  Lock,
  Megaphone,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { DEFAULT_SITE_SETTINGS } from '../data/catalogSeeds';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import {
  isSafeExternalHttpsUrl,
  parseAndValidateGamesImport,
  toSlug,
  validateGamePayload,
} from '../lib/validation';
import {
  batchImportGamesAdmin,
  deleteCategoryAdmin,
  deleteGameAdmin,
  fetchAdminsList,
  fetchAllGamesAdmin,
  fetchUsersAdmin,
  getAdminDashboardStats,
  grantAdminAccess,
  revokeAdminAccess,
  saveCategoryAdmin,
  saveGameAdmin,
  saveSiteSettingsAdmin,
  seedInitialCatalogAdmin,
  updateUserStatusAdmin,
} from '../services/firestoreService';
import type {
  AdConfig,
  AdminGrant,
  Category,
  Game,
  ImportRowResult,
  SiteSettings,
  UserProfile,
} from '../types';

type AdminTab = 'overview' | 'games' | 'import' | 'categories' | 'users' | 'ads' | 'settings';

const ICON_OPTIONS = [
  'Flame',
  'Compass',
  'Gauge',
  'Trophy',
  'Puzzle',
  'Gamepad2',
  'Crosshair',
  'Shield',
  'Users',
  'Cpu',
  'Sparkles',
  'Coffee',
  'Spade',
  'Grid',
  'Zap',
];

const EMPTY_GAME_FORM: Omit<Game, 'createdAt' | 'updatedAt'> = {
  id: '',
  title: '',
  slug: '',
  description: '',
  thumbnailUrl: '',
  category: 'action',
  categoryName: 'Action',
  gameUrl: '',
  provider: '',
  instructions: '',
  isPublished: false,
  isFeatured: false,
  isRecommended: false,
  playCount: 0,
  tags: [],
};

export function AdminDashboardPage() {
  const { user, isAdmin, authReady } = useAuth();
  const { categories, siteSettings, reloadPortal } = usePortal();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  // Admin data states
  const [stats, setStats] = useState({
    publishedGames: 0,
    totalUsers: 0,
    totalCategories: 0,
    totalPlays: 0,
  });
  const [adminGames, setAdminGames] = useState<Game[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminGrants, setAdminGrants] = useState<AdminGrant[]>([]);
  const [gameSearch, setGameSearch] = useState('');

  // Game Editor state
  const [editingGame, setEditingGame] = useState<Omit<Game, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNewGame, setIsNewGame] = useState(true);
  const [tagsInput, setTagsInput] = useState('');

  // Category Editor state
  const [editingCategory, setEditingCategory] = useState<Omit<Category, 'createdAt' | 'updatedAt'> | null>(
    null
  );
  const [isNewCategory, setIsNewCategory] = useState(true);

  // Import state
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importText, setImportText] = useState('');
  const [importResults, setImportResults] = useState<ImportRowResult[] | null>(null);
  const [importing, setImporting] = useState(false);

  // Settings & Ads drafts
  const [settingsDraft, setSettingsDraft] = useState<Omit<SiteSettings, 'updatedAt'>>(
    DEFAULT_SITE_SETTINGS
  );

  useEffect(() => {
    setSettingsDraft({
      siteName: siteSettings.siteName,
      tagline: siteSettings.tagline,
      logoUrl: siteSettings.logoUrl || '',
      seoTitle: siteSettings.seoTitle,
      seoDescription: siteSettings.seoDescription,
      contactEmail: siteSettings.contactEmail || '',
      socialLinks: {
        twitter: siteSettings.socialLinks?.twitter || '',
        discord: siteSettings.socialLinks?.discord || '',
        youtube: siteSettings.socialLinks?.youtube || '',
        github: siteSettings.socialLinks?.github || '',
      },
      adsEnabled: Boolean(siteSettings.adsEnabled),
      adConfig: siteSettings.adConfig || DEFAULT_SITE_SETTINGS.adConfig,
    });
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [st, gList, uList, grants] = await Promise.all([
        getAdminDashboardStats(),
        fetchAllGamesAdmin(),
        fetchUsersAdmin(),
        fetchAdminsList(),
      ]);
      setStats(st);
      setAdminGames(gList);
      setAdminUsers(uList);
      setAdminGrants(grants);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load admin records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const filteredGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    if (!q) return adminGames;
    return adminGames.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.categoryName.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q)
    );
  }, [adminGames, gameSearch]);

  const adminUidSet = useMemo(() => new Set(adminGrants.map((a) => a.uid)), [adminGrants]);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <div className="h-64 rounded-2xl border border-slate-800 bg-[#0b1222] animate-pulse" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <>
        <SeoHead title="Admin Access Restricted – GAMEWORLD" description="Protected administration area." />
        <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0b1222] p-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">Administrator Access Required</h1>
            <p className="mt-2 text-sm text-slate-400">
              {user
                ? 'Your account does not have verified administrator permissions in Firestore.'
                : 'Sign in with an authorized administrator account to manage games, categories, users, and site settings.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {!user ? (
                <Link
                  to="/login"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Sign In
                </Link>
              ) : (
                <Link
                  to="/"
                  className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:text-white"
                >
                  Return Home
                </Link>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  const handleSeedCatalog = async () => {
    const ok = await confirmAction({
      title: 'Sync Sample Catalog to Firestore',
      description:
        'This will write the 15 default categories, 10 playable sample HTML5 games, and initial site settings into Cloud Firestore.',
      confirmLabel: 'Sync Catalog',
    });
    if (!ok) return;
    try {
      const res = await seedInitialCatalogAdmin();
      showToast(
        `Synced ${res.categoriesCount} categories and ${res.gamesCount} playable sample games.`,
        'success'
      );
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Catalog sync failed.', 'error');
    }
  };

  const openNewGame = () => {
    const defaultCat = categories[0];
    setIsNewGame(true);
    setEditingGame({
      ...EMPTY_GAME_FORM,
      category: defaultCat?.slug || 'action',
      categoryName: defaultCat?.name || 'Action',
    });
    setTagsInput('');
  };

  const openEditGame = (game: Game) => {
    setIsNewGame(false);
    setEditingGame({
      id: game.id,
      title: game.title,
      slug: game.slug,
      description: game.description,
      thumbnailUrl: game.thumbnailUrl,
      category: game.category,
      categoryName: game.categoryName,
      gameUrl: game.gameUrl,
      provider: game.provider,
      instructions: game.instructions,
      isPublished: game.isPublished,
      isFeatured: game.isFeatured,
      isRecommended: game.isRecommended,
      playCount: game.playCount,
      tags: game.tags || [],
    });
    setTagsInput((game.tags || []).join(', '));
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame) return;
    const tags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const check = validateGamePayload({ ...editingGame, tags }, categories);
    if (!check.valid || !check.normalized) {
      showToast(check.errors.join(' '), 'error');
      return;
    }
    try {
      await saveGameAdmin(check.normalized, isNewGame);
      showToast(`Saved "${check.normalized.title}".`, 'success');
      setEditingGame(null);
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save game.', 'error');
    }
  };

  const handleQuickToggle = async (game: Game, field: 'isPublished' | 'isFeatured') => {
    try {
      await saveGameAdmin(
        {
          id: game.id,
          title: game.title,
          slug: game.slug,
          description: game.description,
          thumbnailUrl: game.thumbnailUrl,
          category: game.category,
          categoryName: game.categoryName,
          gameUrl: game.gameUrl,
          provider: game.provider,
          instructions: game.instructions,
          isPublished: field === 'isPublished' ? !game.isPublished : game.isPublished,
          isFeatured: field === 'isFeatured' ? !game.isFeatured : game.isFeatured,
          isRecommended: game.isRecommended,
          playCount: game.playCount,
          tags: game.tags || [],
        },
        false
      );
      await Promise.all([loadAdminData(), reloadPortal()]);
      showToast('Game status updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDeleteGame = async (game: Game) => {
    const ok = await confirmAction({
      title: `Delete "${game.title}"?`,
      description: 'This permanently removes the game record from Cloud Firestore.',
      confirmLabel: 'Delete Game',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteGameAdmin(game.id);
      showToast(`Deleted "${game.title}".`, 'info');
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const handleValidateImport = () => {
    try {
      const results = parseAndValidateGamesImport(importText, importFormat, categories);
      setImportResults(results);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to parse import data.', 'error');
    }
  };

  const handleCommitImport = async () => {
    if (!importResults) return;
    const validGames = importResults
      .filter((r) => r.status === 'valid' && r.game)
      .map((r) => r.game!);
    if (validGames.length === 0) {
      showToast('No valid records to import.', 'error');
      return;
    }
    setImporting(true);
    try {
      const res = await batchImportGamesAdmin(validGames);
      showToast(`Imported ${res.imported} game records to Firestore.`, 'success');
      if (res.failed.length > 0) {
        showToast(`Some batches failed: ${res.failed[0]}`, 'error');
      }
      setImportResults(null);
      setImportText('');
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const slug = toSlug(editingCategory.slug || editingCategory.name);
    const id = isNewCategory ? slug : editingCategory.id;
    if (!slug || editingCategory.name.trim().length < 2) {
      showToast('Category name and valid slug are required.', 'error');
      return;
    }
    try {
      await saveCategoryAdmin(
        {
          id,
          name: editingCategory.name.trim(),
          slug,
          description: editingCategory.description.trim(),
          iconName: editingCategory.iconName || 'Gamepad2',
          displayOrder: Math.max(0, Number(editingCategory.displayOrder) || 0),
        },
        isNewCategory
      );
      showToast(`Category "${editingCategory.name}" saved.`, 'success');
      setEditingCategory(null);
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    const ok = await confirmAction({
      title: `Delete category "${cat.name}"?`,
      description: 'Existing games referencing this category should be reassigned beforehand.',
      confirmLabel: 'Delete Category',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteCategoryAdmin(cat.id);
      showToast(`Deleted "${cat.name}".`, 'info');
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete category.', 'error');
    }
  };

  const handleSaveSiteAndAds = async (e: React.FormEvent) => {
    e.preventDefault();
    const adCfg = settingsDraft.adConfig;
    if (settingsDraft.adsEnabled && adCfg) {
      const slots = [adCfg.homeBanner, adCfg.betweenSections, adCfg.gamePageBanner, adCfg.footerBanner];
      for (const s of slots) {
        if (s.enabled) {
          if (s.adUrl && !isSafeExternalHttpsUrl(s.adUrl)) {
            showToast(`Ad URL for "${s.label}" must start with https://`, 'error');
            return;
          }
          if (s.scriptUrl && !isSafeExternalHttpsUrl(s.scriptUrl)) {
            showToast(`Script URL for "${s.label}" must start with https://`, 'error');
            return;
          }
          if (!s.adUrl && !s.scriptUrl) {
            showToast(`Configure a valid HTTPS ad or script URL for "${s.label}" before enabling.`, 'error');
            return;
          }
        }
      }
      if (adCfg.smartlink.enabled && !isSafeExternalHttpsUrl(adCfg.smartlink.url)) {
        showToast('Smartlink URL must be a valid https:// URL before enabling.', 'error');
        return;
      }
    }
    try {
      await saveSiteSettingsAdmin(settingsDraft);
      showToast('Site and advertising settings saved.', 'success');
      await reloadPortal();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    }
  };

  const updateAdSlot = (
    slotKey: 'homeBanner' | 'betweenSections' | 'gamePageBanner' | 'footerBanner',
    patch: Partial<AdConfig['homeBanner']>
  ) => {
    setSettingsDraft((prev) => {
      const base = prev.adConfig || DEFAULT_SITE_SETTINGS.adConfig!;
      return {
        ...prev,
        adConfig: {
          ...base,
          [slotKey]: {
            ...base[slotKey],
            ...patch,
          },
        },
      };
    });
  };

  return (
    <>
      <SeoHead title="Admin Dashboard – GAMEWORLD" description="Manage GAMEWORLD games, categories, users, and settings." />

      <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6">
        {/* Top Bar */}
        <div className="flex flex-col gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Admin Console
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Signed in as {user.email} · Server-enforced Firestore permissions
            </p>
          </div>
          <button
            type="button"
            onClick={handleSeedCatalog}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
          >
            <Database className="h-4 w-4" />
            Sync Sample Catalog to Firestore
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex gap-1.5 overflow-x-auto border-b border-slate-800/80 pb-3">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'games', label: 'Games', icon: FileSpreadsheet },
              { id: 'import', label: 'Import Games', icon: Upload },
              { id: 'categories', label: 'Categories', icon: FolderPlus },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'ads', label: 'Advertising', icon: Megaphone },
              { id: 'settings', label: 'Site Settings', icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-[#0d1424] text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab Views */}
        <div className="mt-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Published Games', val: stats.publishedGames },
                  { label: 'Registered Users', val: stats.totalUsers },
                  { label: 'Categories', val: stats.totalCategories },
                  { label: 'Recorded Game Plays', val: stats.totalPlays },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-slate-800/80 bg-[#0b1222] p-5"
                  >
                    <p className="text-xs font-medium text-slate-400">{kpi.label}</p>
                    <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                      {loading ? '—' : kpi.val.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {stats.publishedGames === 0 && (
                <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-6">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Initialize Live Firestore Catalog
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Your Firestore database currently has 0 game documents. Click{' '}
                    <strong>Sync Sample Catalog to Firestore</strong> above to write the 15
                    categories, 10 playable sample HTML5 games, and initial settings into your
                    live database.
                  </p>
                </div>
              )}
            </div>
          )}

          {tab === 'games' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={gameSearch}
                    onChange={(e) => setGameSearch(e.target.value)}
                    placeholder="Filter games..."
                    className="h-10 w-full rounded-xl border border-slate-800 bg-[#0b1222] pl-9 pr-4 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={openNewGame}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Add Game
                </button>
              </div>

              {editingGame && (
                <form
                  onSubmit={handleSaveGame}
                  className="rounded-2xl border border-blue-500/35 bg-[#0b1222] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h2 className="font-display text-lg font-semibold text-white">
                      {isNewGame ? 'Add New Game' : `Edit: ${editingGame.title}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingGame(null)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Title</label>
                      <input
                        type="text"
                        required
                        value={editingGame.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          setEditingGame((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  title,
                                  slug: isNewGame ? toSlug(title) : prev.slug,
                                  id: isNewGame ? toSlug(title) : prev.id,
                                }
                              : null
                          );
                        }}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Slug</label>
                      <input
                        type="text"
                        required
                        value={editingGame.slug}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, slug: toSlug(e.target.value) } : null
                          )
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Category</label>
                      <select
                        value={editingGame.category}
                        onChange={(e) => {
                          const cat = categories.find((c) => c.slug === e.target.value);
                          setEditingGame((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  category: e.target.value,
                                  categoryName: cat?.name || e.target.value,
                                }
                              : null
                          );
                        }}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Developer / Provider
                      </label>
                      <input
                        type="text"
                        required
                        value={editingGame.provider}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, provider: e.target.value } : null
                          )
                        }
                        placeholder="e.g. GameWorld Originals"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Authorized Game Embed URL (HTTPS or /play/&lt;slug&gt;/index.html)
                      </label>
                      <input
                        type="text"
                        value={editingGame.gameUrl}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, gameUrl: e.target.value } : null
                          )
                        }
                        placeholder="https://... or /play/apex-drift-circuit/index.html"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Thumbnail URL (HTTPS or built-in asset path)
                      </label>
                      <input
                        type="text"
                        value={editingGame.thumbnailUrl}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, thumbnailUrl: e.target.value } : null
                          )
                        }
                        placeholder="https://... (optional)"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">Description</label>
                    <textarea
                      rows={3}
                      required
                      value={editingGame.description}
                      onChange={(e) =>
                        setEditingGame((prev) =>
                          prev ? { ...prev, description: e.target.value } : null
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#070b15] p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Game Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={editingGame.instructions}
                      onChange={(e) =>
                        setEditingGame((prev) =>
                          prev ? { ...prev, instructions: e.target.value } : null
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-slate-800 bg-[#070b15] p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      Tags (comma-separated, max 8)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="racing, drift, arcade"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1 text-sm text-slate-200">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingGame.isPublished}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, isPublished: e.target.checked } : null
                          )
                        }
                      />
                      Published
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingGame.isFeatured}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, isFeatured: e.target.checked } : null
                          )
                        }
                      />
                      Featured
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingGame.isRecommended}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, isRecommended: e.target.checked } : null
                          )
                        }
                      />
                      Recommended
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingGame(null)}
                      className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                    >
                      Save Game
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#0b1222]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Provider</th>
                      <th className="px-4 py-3 font-medium text-right">Plays</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredGames.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          No games stored in Firestore yet. Add a game or sync the sample catalog.
                        </td>
                      </tr>
                    ) : (
                      filteredGames.map((g) => (
                        <tr key={g.id} className="hover:bg-[#10192f]/60">
                          <td className="px-4 py-3 font-medium text-white">{g.title}</td>
                          <td className="px-4 py-3 text-slate-300">{g.categoryName}</td>
                          <td className="px-4 py-3 text-slate-400">{g.provider}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-300 tabular-nums">
                            {g.playCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className={g.isPublished ? 'text-emerald-400' : 'text-amber-400'}>
                              {g.isPublished ? 'Published' : 'Draft'}
                            </span>
                            {g.isFeatured ? ' · Featured' : ''}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleQuickToggle(g, 'isPublished')}
                                title={g.isPublished ? 'Unpublish' : 'Publish'}
                                className="rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:border-slate-600 hover:text-white"
                              >
                                {g.isPublished ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickToggle(g, 'isFeatured')}
                                title={g.isFeatured ? 'Unfeature' : 'Feature'}
                                className={`rounded-lg border border-slate-800 p-1.5 ${
                                  g.isFeatured ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                <Star className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditGame(g)}
                                title="Edit"
                                className="rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:border-blue-500/40 hover:text-white"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGame(g)}
                                title="Delete"
                                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'import' && (
            <div className="space-y-6 rounded-2xl border border-slate-800/80 bg-[#0b1222] p-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Bulk Game Import (JSON / CSV)
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Import authorized HTML5 game records from legitimate providers. Every record is
                  validated against schema limits, category slugs, and HTTPS URL rules before write.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#070b15] p-1">
                  <button
                    type="button"
                    onClick={() => setImportFormat('json')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      importFormat === 'json' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    JSON Array
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFormat('csv')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      importFormat === 'csv' ? 'bg-blue-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    CSV File / Text
                  </button>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-[#0d1424] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500">
                  <Upload className="h-3.5 w-3.5" />
                  Load .json or .csv File
                  <input
                    type="file"
                    accept=".json,.csv,.txt"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.name.endsWith('.csv')) setImportFormat('csv');
                      else if (file.name.endsWith('.json')) setImportFormat('json');
                      void file.text().then(setImportText);
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (importFormat === 'json') {
                      setImportText(
                        JSON.stringify(
                          [
                            {
                              title: 'Orbital Defense Example',
                              slug: 'orbital-defense-example',
                              description: 'Licensed HTML5 tower strategy game from an authorized provider.',
                              category: 'strategy',
                              gameUrl: 'https://example-licensed-cdn.com/games/orbital/index.html',
                              thumbnailUrl: '',
                              provider: 'Authorized Studio',
                              instructions: 'Place defense nodes to intercept incoming waves.',
                              isPublished: false,
                              isFeatured: false,
                              isRecommended: false,
                              tags: ['strategy', 'defense'],
                            },
                          ],
                          null,
                          2
                        )
                      );
                    } else {
                      setImportText(
                        'title,slug,description,category,gameUrl,thumbnailUrl,provider,instructions,isPublished,tags\n' +
                          '"Orbital Defense Example","orbital-defense-example","Licensed HTML5 tower strategy game from an authorized provider.","strategy","https://example-licensed-cdn.com/games/orbital/index.html","","Authorized Studio","Place defense nodes to intercept waves.",false,"strategy|defense"'
                      );
                    }
                  }}
                  className="text-xs font-medium text-blue-400 hover:text-blue-300"
                >
                  Insert Sample Template
                </button>
              </div>

              <textarea
                rows={9}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={
                  importFormat === 'json'
                    ? 'Paste JSON array of game records...'
                    : 'Paste CSV with header row: title,slug,description,category,gameUrl,thumbnailUrl,provider,instructions,isPublished,tags'
                }
                className="w-full rounded-xl border border-slate-800 bg-[#070b15] p-3.5 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleValidateImport}
                  disabled={!importText.trim()}
                  className="rounded-xl border border-slate-700 bg-[#0d1424] px-4 py-2 text-sm font-semibold text-white hover:border-blue-500/50 disabled:opacity-40"
                >
                  Validate Records
                </button>
                {importResults && importResults.some((r) => r.status === 'valid') && (
                  <button
                    type="button"
                    disabled={importing}
                    onClick={handleCommitImport}
                    className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                  >
                    {importing
                      ? 'Importing...'
                      : `Import ${importResults.filter((r) => r.status === 'valid').length} Valid Games`}
                  </button>
                )}
              </div>

              {importResults && (
                <div className="rounded-xl border border-slate-800 bg-[#070b15] p-4">
                  <p className="text-xs font-semibold text-white">
                    Validation Report: {importResults.filter((r) => r.status === 'valid').length}{' '}
                    valid · {importResults.filter((r) => r.status === 'error').length} errors
                  </p>
                  <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto text-xs">
                    {importResults.map((res) => (
                      <li
                        key={res.row}
                        className={`flex items-start gap-2 rounded-lg px-3 py-2 ${
                          res.status === 'valid'
                            ? 'bg-emerald-500/10 text-emerald-200'
                            : 'bg-red-500/10 text-red-200'
                        }`}
                      >
                        {res.status === 'valid' ? (
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                        )}
                        <span>
                          Row {res.row} ({res.title}):{' '}
                          {res.status === 'valid' ? 'Ready to import' : res.message}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  Manage Categories ({categories.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewCategory(true);
                    setEditingCategory({
                      id: '',
                      name: '',
                      slug: '',
                      description: '',
                      iconName: 'Gamepad2',
                      displayOrder: categories.length + 1,
                    });
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <Plus className="h-4 w-4" />
                  Add Category
                </button>
              </div>

              {editingCategory && (
                <form
                  onSubmit={handleSaveCategory}
                  className="rounded-2xl border border-blue-500/35 bg-[#0b1222] p-6 space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Name</label>
                      <input
                        type="text"
                        required
                        value={editingCategory.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setEditingCategory((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  name,
                                  slug: isNewCategory ? toSlug(name) : prev.slug,
                                }
                              : null
                          );
                        }}
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Slug</label>
                      <input
                        type="text"
                        required
                        disabled={!isNewCategory}
                        value={editingCategory.slug}
                        onChange={(e) =>
                          setEditingCategory((prev) =>
                            prev ? { ...prev, slug: toSlug(e.target.value) } : null
                          )
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 font-mono text-sm text-white disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">Icon</label>
                      <select
                        value={editingCategory.iconName}
                        onChange={(e) =>
                          setEditingCategory((prev) =>
                            prev ? { ...prev, iconName: e.target.value } : null
                          )
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                      >
                        {ICON_OPTIONS.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Display Order
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        value={editingCategory.displayOrder}
                        onChange={(e) =>
                          setEditingCategory((prev) =>
                            prev ? { ...prev, displayOrder: Number(e.target.value) } : null
                          )
                        }
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300">Description</label>
                    <input
                      type="text"
                      maxLength={300}
                      value={editingCategory.description}
                      onChange={(e) =>
                        setEditingCategory((prev) =>
                          prev ? { ...prev, description: e.target.value } : null
                        )
                      }
                      className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
                    >
                      Save Category
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#0b1222]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Slug</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-[#10192f]/60">
                        <td className="px-4 py-3 font-mono text-slate-400 tabular-nums">
                          {cat.displayOrder}
                        </td>
                        <td className="px-4 py-3 font-medium text-white">{cat.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-400">{cat.slug}</td>
                        <td className="px-4 py-3 text-slate-300 max-w-md truncate">
                          {cat.description}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewCategory(false);
                                setEditingCategory({
                                  id: cat.id,
                                  name: cat.name,
                                  slug: cat.slug,
                                  description: cat.description,
                                  iconName: cat.iconName,
                                  displayOrder: cat.displayOrder,
                                });
                              }}
                              className="rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:border-blue-500/40"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-red-500/50 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-800/80 bg-[#0b1222]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 text-xs text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Display Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {adminUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                        No registered user profiles stored yet.
                      </td>
                    </tr>
                  ) : (
                    adminUsers.map((u) => {
                      const hasGrant = adminUidSet.has(u.uid);
                      const isSelf = u.uid === user.uid;
                      return (
                        <tr key={u.uid} className="hover:bg-[#10192f]/60">
                          <td className="px-4 py-3 font-medium text-white">{u.displayName}</td>
                          <td className="px-4 py-3 text-slate-300">{u.email}</td>
                          <td className="px-4 py-3 text-xs">
                            <span className={hasGrant || u.role === 'admin' ? 'text-emerald-400' : 'text-slate-400'}>
                              {hasGrant || u.role === 'admin' ? 'admin' : 'user'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className={u.status === 'active' ? 'text-emerald-400' : 'text-red-400'}>
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              {!isSelf && (
                                <>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const next = u.status === 'active' ? 'suspended' : 'active';
                                      await updateUserStatusAdmin(u.uid, next);
                                      showToast(`User status set to ${next}.`, 'success');
                                      await loadAdminData();
                                    }}
                                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-slate-500"
                                  >
                                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (hasGrant) {
                                        await revokeAdminAccess(u.uid);
                                        showToast(`Revoked admin access for ${u.email}.`, 'info');
                                      } else {
                                        await grantAdminAccess(u.uid, u.email);
                                        showToast(`Granted admin access to ${u.email}.`, 'success');
                                      }
                                      await loadAdminData();
                                    }}
                                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-blue-300 hover:border-blue-500"
                                  >
                                    {hasGrant ? 'Revoke Admin' : 'Make Admin'}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'ads' && (
            <form
              onSubmit={handleSaveSiteAndAds}
              className="space-y-6 rounded-2xl border border-slate-800/80 bg-[#0b1222] p-6"
            >
              <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Advertising & Monetization Controls
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    All placements stay hidden until valid HTTPS publisher URLs are configured and
                    enabled. Forced redirects and overlays over game controls are disabled by
                    design.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2.5 rounded-xl border border-slate-700 bg-[#070b15] px-4 py-2 text-sm font-medium text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.adsEnabled}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, adsEnabled: e.target.checked }))
                    }
                  />
                  Enable Advertising
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Provider</label>
                  <select
                    value={settingsDraft.adConfig?.provider || 'none'}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        adConfig: {
                          ...(prev.adConfig || DEFAULT_SITE_SETTINGS.adConfig!),
                          provider: e.target.value as AdConfig['provider'],
                        },
                      }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  >
                    <option value="none">Disabled</option>
                    <option value="adsterra">Adsterra</option>
                    <option value="custom">Authorized Partner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Adsterra Smartlink URL (HTTPS)
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settingsDraft.adConfig?.smartlink.url || ''}
                      onChange={(e) =>
                        setSettingsDraft((prev) => {
                          const base = prev.adConfig || DEFAULT_SITE_SETTINGS.adConfig!;
                          return {
                            ...prev,
                            adConfig: {
                              ...base,
                              smartlink: { ...base.smartlink, url: e.target.value },
                            },
                          };
                        })
                      }
                      className="h-10 flex-1 rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                    />
                    <label className="flex items-center gap-1.5 text-xs text-slate-300 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={Boolean(settingsDraft.adConfig?.smartlink.enabled)}
                        onChange={(e) =>
                          setSettingsDraft((prev) => {
                            const base = prev.adConfig || DEFAULT_SITE_SETTINGS.adConfig!;
                            return {
                              ...prev,
                              adConfig: {
                                ...base,
                                smartlink: { ...base.smartlink, enabled: e.target.checked },
                              },
                            };
                          })
                        }
                      />
                      Active
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {(
                  [
                    { key: 'homeBanner', title: 'Homepage Banner' },
                    { key: 'betweenSections', title: 'Between Game Sections' },
                    { key: 'gamePageBanner', title: 'Game Page Placement' },
                    { key: 'footerBanner', title: 'Footer Banner' },
                  ] as const
                ).map(({ key, title }) => {
                  const slot = settingsDraft.adConfig?.[key] || DEFAULT_SITE_SETTINGS.adConfig![key];
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-slate-800 bg-[#070b15] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">{title}</h3>
                        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={slot.enabled}
                            onChange={(e) => updateAdSlot(key, { enabled: e.target.checked })}
                          />
                          Enabled
                        </label>
                      </div>
                      <input
                        type="url"
                        placeholder="Banner HTTPS iframe URL (optional)"
                        value={slot.adUrl}
                        onChange={(e) => updateAdSlot(key, { adUrl: e.target.value })}
                        className="h-9 w-full rounded-lg border border-slate-800 bg-[#0b1222] px-3 text-xs text-white"
                      />
                      <input
                        type="url"
                        placeholder="Adsterra Script HTTPS src URL (optional)"
                        value={slot.scriptUrl}
                        onChange={(e) => updateAdSlot(key, { scriptUrl: e.target.value })}
                        className="h-9 w-full rounded-lg border border-slate-800 bg-[#0b1222] px-3 text-xs text-white"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Save Advertising Settings
                </button>
              </div>
            </form>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSiteAndAds}
              className="space-y-4 rounded-2xl border border-slate-800/80 bg-[#0b1222] p-6"
            >
              <h2 className="font-display text-lg font-semibold text-white">Website & SEO Settings</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Website Name</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={settingsDraft.siteName}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, siteName: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Tagline</label>
                  <input
                    type="text"
                    maxLength={140}
                    value={settingsDraft.tagline}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, tagline: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Logo URL (HTTPS)</label>
                  <input
                    type="text"
                    value={settingsDraft.logoUrl || ''}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, logoUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Contact Email</label>
                  <input
                    type="email"
                    value={settingsDraft.contactEmail || ''}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, contactEmail: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">SEO Title</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={settingsDraft.seoTitle}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, seoTitle: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    SEO Description
                  </label>
                  <input
                    type="text"
                    maxLength={260}
                    value={settingsDraft.seoDescription}
                    onChange={(e) =>
                      setSettingsDraft((prev) => ({ ...prev, seoDescription: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                  />
                </div>
              </div>

              <h3 className="pt-2 text-sm font-semibold text-white">Social Links (HTTPS)</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {(['twitter', 'discord', 'youtube', 'github'] as const).map((net) => (
                  <div key={net}>
                    <label className="block text-xs font-medium capitalize text-slate-400">
                      {net}
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settingsDraft.socialLinks?.[net] || ''}
                      onChange={(e) =>
                        setSettingsDraft((prev) => ({
                          ...prev,
                          socialLinks: {
                            ...(prev.socialLinks || {}),
                            [net]: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Save Website Settings
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
