import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  Download,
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
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { DEFAULT_SITE_SETTINGS, isLegacyDemoGame } from '../data/catalogSeeds';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import {
  isSafeExternalHttpsUrl,
  parseAndValidateGamesImport,
  parsePlaygamaCatalogJson,
  toSlug,
  validateGamePayload,
} from '../lib/validation';
import {
  batchImportGamesAdmin,
  bulkSetPublishedAdmin,
  cleanupLegacyDemoGamesAdmin,
  computeAdminDashboardStats,
  deleteCategoryAdmin,
  deleteGameAdmin,
  detectLegacyDemoGamesAdmin,
  fetchAdminsList,
  fetchAllGamesAdmin,
  fetchUsersAdmin,
  grantAdminAccess,
  revokeAdminAccess,
  saveCategoryAdmin,
  saveGameAdmin,
  saveSiteSettingsAdmin,
  syncCategoriesAndSettingsAdmin,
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
type GameStatusFilter = 'all' | 'draft' | 'published';

const PLAYGAMA_ASSET_PATH = '/assets/aistudio/games_efbf7759.json';
const ADMIN_TABLE_PAGE_SIZE = 50;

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
    draftGames: 0,
    totalUsers: 0,
    totalCategories: 0,
    totalPlays: 0,
  });
  const [adminGames, setAdminGames] = useState<Game[]>([]);
  const [legacyDemoGames, setLegacyDemoGames] = useState<Game[]>([]);
  const [cleaningDemos, setCleaningDemos] = useState(false);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminGrants, setAdminGrants] = useState<AdminGrant[]>([]);
  const [gameSearch, setGameSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<GameStatusFilter>('all');
  const [gamesPage, setGamesPage] = useState(1);
  const [selectedGameIds, setSelectedGameIds] = useState<Set<string>>(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);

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
  const [importProgress, setImportProgress] = useState<{ done: number; total: number } | null>(null);
  const [playgamaLimit, setPlaygamaLimit] = useState<number>(200);
  const [skipExistingOnImport, setSkipExistingOnImport] = useState<boolean>(true);
  const [loadingPlaygamaFile, setLoadingPlaygamaFile] = useState<boolean>(false);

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
      const [gList, uList, grants, legacyDetected] = await Promise.all([
        fetchAllGamesAdmin(2500),
        fetchUsersAdmin(),
        fetchAdminsList(),
        detectLegacyDemoGamesAdmin(),
      ]);
      const combinedLegacy = new Map<string, Game>();
      for (const g of legacyDetected) combinedLegacy.set(g.id, g);
      for (const g of gList) {
        if (isLegacyDemoGame(g)) combinedLegacy.set(g.id, g);
      }

      setStats(
        computeAdminDashboardStats({
          games: gList,
          usersCount: uList.length,
          categoriesCount: categories.length,
        })
      );
      setAdminGames(gList);
      setLegacyDemoGames(Array.from(combinedLegacy.values()));
      setAdminUsers(uList);
      setAdminGrants(grants);
      setSelectedGameIds(new Set());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load admin records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, categories.length, showToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const existingGameIdsSet = useMemo(() => new Set(adminGames.map((g) => g.id)), [adminGames]);

  const gameCounts = useMemo(() => {
    let draft = 0;
    let published = 0;
    for (const g of adminGames) {
      if (g.isPublished) published++;
      else draft++;
    }
    return { all: adminGames.length, draft, published };
  }, [adminGames]);

  const filteredGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    return adminGames.filter((g) => {
      if (statusFilter === 'draft' && g.isPublished) return false;
      if (statusFilter === 'published' && !g.isPublished) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.categoryName.toLowerCase().includes(q) ||
        g.provider.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q)
      );
    });
  }, [adminGames, gameSearch, statusFilter]);

  const totalGamesPages = Math.max(1, Math.ceil(filteredGames.length / ADMIN_TABLE_PAGE_SIZE));
  const safeGamesPage = Math.min(gamesPage, totalGamesPages);
  const paginatedGames = useMemo(() => {
    const start = (safeGamesPage - 1) * ADMIN_TABLE_PAGE_SIZE;
    return filteredGames.slice(start, start + ADMIN_TABLE_PAGE_SIZE);
  }, [filteredGames, safeGamesPage]);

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

  const handleSyncCategoriesAndSettings = async () => {
    const ok = await confirmAction({
      title: 'Sync Categories & Settings to Firestore',
      description:
        'This ensures all 15 GAMEWORLD categories and site settings exist in Cloud Firestore. No demo or sample games are added.',
      confirmLabel: 'Sync Categories',
    });
    if (!ok) return;
    try {
      const res = await syncCategoriesAndSettingsAdmin();
      showToast(`Synced ${res.categoriesCount} categories and site settings.`, 'success');
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sync failed.', 'error');
    }
  };

  const handleCleanupLegacyDemos = async () => {
    if (legacyDemoGames.length === 0) {
      showToast('No legacy demo or sample games found in Firestore.', 'info');
      return;
    }
    const ok = await confirmAction({
      title: `Delete ${legacyDemoGames.length} Old Demo Game(s)?`,
      description: `Only legacy demo/sample records (${legacyDemoGames.map((g) => g.title).slice(0, 5).join(', ')}${legacyDemoGames.length > 5 ? '…' : ''}) will be deleted from Firestore. Users, admin roles, categories, site settings, and Playgama games will NOT be modified.`,
      confirmLabel: 'Delete Old Demo Games',
      danger: true,
    });
    if (!ok) return;
    setCleaningDemos(true);
    try {
      const res = await cleanupLegacyDemoGamesAdmin(adminGames);
      showToast(`Removed ${res.deletedCount} legacy demo game record(s) from Firestore.`, 'success');
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to remove legacy demo games.', 'error');
    } finally {
      setCleaningDemos(false);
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

  const handleBulkPublishChange = async (publish: boolean) => {
    const targets = adminGames.filter((g) => selectedGameIds.has(g.id));
    if (targets.length === 0) return;
    const ok = await confirmAction({
      title: publish
        ? `Approve & Publish ${targets.length} Selected Game(s)?`
        : `Move ${targets.length} Selected Game(s) to Draft?`,
      description: publish
        ? 'Published games become immediately visible to all visitors on GAMEWORLD.'
        : 'Draft games are hidden from public pages until published again.',
      confirmLabel: publish ? 'Publish Selected' : 'Set as Draft',
    });
    if (!ok) return;
    setBulkUpdating(true);
    try {
      const updated = await bulkSetPublishedAdmin(targets, publish);
      showToast(
        publish ? `Published ${updated} approved game(s).` : `Moved ${updated} game(s) to Draft.`,
        'success'
      );
      await Promise.all([loadAdminData(), reloadPortal()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Bulk status update failed.', 'error');
    } finally {
      setBulkUpdating(false);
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

  const handleLoadAttachedPlaygamaCatalog = async () => {
    setLoadingPlaygamaFile(true);
    try {
      const response = await fetch(PLAYGAMA_ASSET_PATH);
      if (!response.ok) {
        throw new Error(`Could not load Playgama JSON (${response.status}).`);
      }
      const parsed = (await response.json()) as unknown;
      const results = parsePlaygamaCatalogJson(parsed, categories, {
        maxCount: playgamaLimit > 0 ? playgamaLimit : undefined,
      });
      const filtered = skipExistingOnImport
        ? results.filter((r) => !r.game || !existingGameIdsSet.has(r.game.id))
        : results;
      setImportFormat('json');
      setImportResults(filtered);
      const validCount = filtered.filter((r) => r.status === 'valid').length;
      showToast(
        `Loaded ${validCount} Playgama game drafts ready to import${
          skipExistingOnImport && filtered.length < results.length
            ? ` (${results.length - filtered.length} already in Firestore skipped)`
            : ''
        }.`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to parse Playgama catalog.', 'error');
    } finally {
      setLoadingPlaygamaFile(false);
    }
  };

  const handleValidateImport = () => {
    try {
      const results = parseAndValidateGamesImport(importText, importFormat, categories, {
        forceDraft: true,
      });
      const filtered = skipExistingOnImport
        ? results.filter((r) => !r.game || !existingGameIdsSet.has(r.game.id))
        : results;
      setImportResults(filtered);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to parse import data.', 'error');
    }
  };

  const handleCommitImport = async () => {
    if (!importResults) return;
    const validGames = importResults
      .filter((r) => r.status === 'valid' && r.game)
      .map((r) => ({
        ...r.game!,
        // Guarantee strict Draft state on import — never live without Admin approval
        isPublished: false,
        isFeatured: false,
        isRecommended: false,
      }));
    if (validGames.length === 0) {
      showToast('No valid new draft records to import.', 'error');
      return;
    }
    setImporting(true);
    setImportProgress({ done: 0, total: validGames.length });
    try {
      const res = await batchImportGamesAdmin(validGames, {
        existingGameIds: existingGameIdsSet,
        onProgress: (done, total) => setImportProgress({ done, total }),
      });
      showToast(
        `Imported ${res.imported} games as Drafts. Review and approve them in the Games tab to publish.`,
        'success'
      );
      if (res.failed.length > 0) {
        showToast(`Some batches failed: ${res.failed[0]}`, 'error');
      }
      setImportResults(null);
      setImportText('');
      await Promise.all([loadAdminData(), reloadPortal()]);
      setTab('games');
      setStatusFilter('draft');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
      setImportProgress(null);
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

  const validImportCount = importResults ? importResults.filter((r) => r.status === 'valid').length : 0;
  const errorImportCount = importResults ? importResults.filter((r) => r.status === 'error').length : 0;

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
            onClick={handleSyncCategoriesAndSettings}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
          >
            <Database className="h-4 w-4" />
            Sync Categories &amp; Settings
          </button>
        </div>

        {/* Legacy Demo Games Removal Alert */}
        {legacyDemoGames.length > 0 && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-amber-200">
                {legacyDemoGames.length} Legacy Demo Game{legacyDemoGames.length === 1 ? '' : 's'} Detected in Firestore
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-amber-100/85">
                Detected old demo/sample records ({legacyDemoGames.map((g) => g.title).slice(0, 4).join(', ')}
                {legacyDemoGames.length > 4 ? ` +${legacyDemoGames.length - 4} more` : ''}). Delete only those demo game records without touching users, admin roles, categories, settings, or Playgama games.
              </p>
            </div>
            <button
              type="button"
              disabled={cleaningDemos}
              onClick={handleCleanupLegacyDemos}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              {cleaningDemos ? 'Removing Demo Games...' : 'Delete Old Demo Games Only'}
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex gap-1.5 overflow-x-auto border-b border-slate-800/80 pb-3">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'games', label: `Games (${gameCounts.all})`, icon: FileSpreadsheet },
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: 'Published Games', val: stats.publishedGames },
                  { label: 'Drafts (Pending)', val: stats.draftGames },
                  { label: 'Registered Users', val: stats.totalUsers },
                  { label: 'Categories', val: stats.totalCategories },
                  { label: 'Recorded Plays', val: stats.totalPlays },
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

              {stats.publishedGames === 0 && stats.draftGames === 0 && (
                <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-6">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Import Playgama Games as Drafts
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    All demo games have been removed from GAMEWORLD. Open the{' '}
                    <strong>Import Games</strong> tab to load authorized games from the attached
                    Playgama JSON file as <strong>Drafts</strong>, then approve and publish chosen
                    titles from the <strong>Games</strong> tab.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('import')}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Upload className="h-4 w-4" />
                    Go to Import Games
                  </button>
                </div>
              )}

              {stats.publishedGames === 0 && stats.draftGames > 0 && (
                <div className="rounded-2xl border border-purple-500/30 bg-purple-500/10 p-6">
                  <h2 className="font-display text-lg font-semibold text-white">
                    {stats.draftGames.toLocaleString()} Draft Games Awaiting Admin Approval
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300">
                    Imported Playgama games remain hidden from the public website until you
                    approve and publish them. Review your drafts in the <strong>Games</strong> tab.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('games');
                      setStatusFilter('draft');
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500"
                  >
                    <Eye className="h-4 w-4" />
                    Review Drafts
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'games' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[220px] max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={gameSearch}
                      onChange={(e) => {
                        setGameSearch(e.target.value);
                        setGamesPage(1);
                      }}
                      placeholder="Filter by title, category, provider..."
                      className="h-10 w-full rounded-xl border border-slate-800 bg-[#0b1222] pl-9 pr-4 text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0b1222] p-1">
                    {(
                      [
                        { id: 'all', label: `All (${gameCounts.all})` },
                        { id: 'draft', label: `Drafts (${gameCounts.draft})` },
                        { id: 'published', label: `Published (${gameCounts.published})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(f.id);
                          setGamesPage(1);
                          setSelectedGameIds(new Set());
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                          statusFilter === f.id
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedGameIds.size > 0 && (
                    <>
                      <button
                        type="button"
                        disabled={bulkUpdating}
                        onClick={() => handleBulkPublishChange(true)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Publish ({selectedGameIds.size})
                      </button>
                      <button
                        type="button"
                        disabled={bulkUpdating}
                        onClick={() => handleBulkPublishChange(false)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Set Draft ({selectedGameIds.size})
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={openNewGame}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Add Game
                  </button>
                </div>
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
                        placeholder="e.g. Playgama"
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Authorized Game Embed URL (HTTPS)
                      </label>
                      <input
                        type="text"
                        value={editingGame.gameUrl}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, gameUrl: e.target.value } : null
                          )
                        }
                        placeholder="https://playgama.com/export/game/..."
                        className="mt-1 h-10 w-full rounded-xl border border-slate-800 bg-[#070b15] px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Thumbnail URL (HTTPS)
                      </label>
                      <input
                        type="text"
                        value={editingGame.thumbnailUrl}
                        onChange={(e) =>
                          setEditingGame((prev) =>
                            prev ? { ...prev, thumbnailUrl: e.target.value } : null
                          )
                        }
                        placeholder="https://..."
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
                      placeholder="puzzle, merge, casual"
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
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label="Select visible games"
                          checked={
                            paginatedGames.length > 0 &&
                            paginatedGames.every((g) => selectedGameIds.has(g.id))
                          }
                          onChange={(e) => {
                            const next = new Set(selectedGameIds);
                            if (e.target.checked) {
                              for (const g of paginatedGames) next.add(g.id);
                            } else {
                              for (const g of paginatedGames) next.delete(g.id);
                            }
                            setSelectedGameIds(next);
                          }}
                        />
                      </th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Provider</th>
                      <th className="px-4 py-3 font-medium text-right">Plays</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {paginatedGames.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                          No matching games in Firestore. Open <strong>Import Games</strong> to import
                          Playgama games as drafts.
                        </td>
                      </tr>
                    ) : (
                      paginatedGames.map((g) => (
                        <tr key={g.id} className="hover:bg-[#10192f]/60">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Select ${g.title}`}
                              checked={selectedGameIds.has(g.id)}
                              onChange={(e) => {
                                const next = new Set(selectedGameIds);
                                if (e.target.checked) next.add(g.id);
                                else next.delete(g.id);
                                setSelectedGameIds(next);
                              }}
                            />
                          </td>
                          <td className="px-4 py-3 font-medium text-white">
                            <div className="flex items-center gap-3">
                              {g.thumbnailUrl ? (
                                <img
                                  src={g.thumbnailUrl}
                                  alt=""
                                  className="h-8 w-12 rounded object-cover bg-slate-900 shrink-0"
                                  loading="lazy"
                                />
                              ) : null}
                              <span className="line-clamp-1">{g.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-300">{g.categoryName}</td>
                          <td className="px-4 py-3 text-slate-400">{g.provider}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-300 tabular-nums">
                            {g.playCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className={g.isPublished ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                              {g.isPublished ? 'Published' : 'Draft'}
                            </span>
                            {g.isFeatured ? ' · Featured' : ''}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleQuickToggle(g, 'isPublished')}
                                title={g.isPublished ? 'Unpublish (Move to Draft)' : 'Approve & Publish'}
                                className="rounded-lg border border-slate-800 p-1.5 text-slate-300 hover:border-slate-600 hover:text-white"
                              >
                                {g.isPublished ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5 text-emerald-400" />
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

              {totalGamesPages > 1 && (
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>
                    Page {safeGamesPage} of {totalGamesPages} ({filteredGames.length} games)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeGamesPage <= 1}
                      onClick={() => setGamesPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={safeGamesPage >= totalGamesPages}
                      onClick={() => setGamesPage((p) => Math.min(totalGamesPages, p + 1))}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'import' && (
            <div className="space-y-6">
              {/* Playgama Catalog Loader Card */}
              <div className="rounded-2xl border border-purple-500/35 bg-[#120b24] p-6 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 text-[11px] font-bold text-purple-200">
                      <Sparkles className="h-3.5 w-3.5" />
                      Playgama Approved Catalog · Draft Mode Enforced
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-semibold text-white">
                      Import Playgama Games from Attached Catalog
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-purple-100/80">
                      Parses authorized games from <code className="text-cyan-300">games.json</code>, maps
                      genres into GAMEWORLD categories, and saves all imported records strictly as{' '}
                      <strong>Draft</strong> (<code className="text-amber-300">isPublished: false</code>).
                      No imported game becomes live without Admin approval.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-purple-200 mb-1">
                      Batch Size to Load
                    </label>
                    <select
                      value={playgamaLimit}
                      onChange={(e) => setPlaygamaLimit(Number(e.target.value))}
                      className="h-10 rounded-xl border border-purple-500/30 bg-[#0b0718] px-3 text-xs font-semibold text-white"
                    >
                      <option value={100}>First 100 Playgama Games</option>
                      <option value={200}>First 200 Playgama Games (Recommended)</option>
                      <option value={500}>First 500 Playgama Games</option>
                      <option value={1000}>First 1,000 Playgama Games</option>
                      <option value={0}>All 3,171 Playgama Games</option>
                    </select>
                  </div>

                  <label className="mt-4 inline-flex items-center gap-2 text-xs text-purple-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skipExistingOnImport}
                      onChange={(e) => setSkipExistingOnImport(e.target.checked)}
                    />
                    Skip games already in Firestore
                  </label>

                  <button
                    type="button"
                    disabled={loadingPlaygamaFile || importing}
                    onClick={handleLoadAttachedPlaygamaCatalog}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-5 text-xs font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {loadingPlaygamaFile ? 'Loading Playgama JSON...' : 'Load Playgama Catalog as Drafts'}
                  </button>
                </div>
              </div>

              {/* Manual JSON / CSV Import Card */}
              <div className="space-y-6 rounded-2xl border border-slate-800/80 bg-[#0b1222] p-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Upload or Paste Playgama / Custom JSON or CSV
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Supports Playgama export JSON (<code className="text-slate-300">{`{ segments: [{ hits }] }`}</code>),
                    standard GAMEWORLD JSON arrays, or CSV files. All imported games start as{' '}
                    <strong>Draft</strong>.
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
                      JSON (Playgama / Array)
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
                </div>

                <textarea
                  rows={8}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder={
                    importFormat === 'json'
                      ? 'Paste Playgama JSON or a JSON array of game records...'
                      : 'Paste CSV with header row: title,slug,description,category,gameUrl,thumbnailUrl,provider,instructions,tags'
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
                  {importResults && validImportCount > 0 && (
                    <button
                      type="button"
                      disabled={importing}
                      onClick={handleCommitImport}
                      className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      {importing && importProgress
                        ? `Importing Drafts (${importProgress.done}/${importProgress.total})...`
                        : `Import ${validImportCount.toLocaleString()} Games as Draft`}
                    </button>
                  )}
                </div>

                {importResults && (
                  <div className="rounded-xl border border-slate-800 bg-[#070b15] p-4">
                    <p className="text-xs font-semibold text-white">
                      Validation Report: {validImportCount.toLocaleString()} valid drafts ·{' '}
                      {errorImportCount.toLocaleString()} errors
                      {importResults.length > 100 ? ' (showing first 100 rows)' : ''}
                    </p>
                    <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
                      {importResults.slice(0, 100).map((res) => (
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
                            {res.status === 'valid'
                              ? `Draft ready · ${res.game?.categoryName || ''}`
                              : res.message}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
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
                    Advertising &amp; Monetization Controls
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
              <h2 className="font-display text-lg font-semibold text-white">Website &amp; SEO Settings</h2>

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
