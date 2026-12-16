import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  LEGACY_DEMO_GAME_IDS,
  isLegacyDemoGame,
} from '../data/catalogSeeds';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  AdminGrant,
  Category,
  FavoriteRecord,
  Game,
  PlayHistoryRecord,
  SiteSettings,
  UserProfile,
  UserStatus,
} from '../types';

const BOOTSTRAPPED_ADMIN_EMAIL = 'sr0632890@gmail.com';
const GUEST_HISTORY_KEY = 'gameworld_guest_history_v1';

function sortGames(games: Game[], sortBy: 'popular' | 'newest' | 'title'): Game[] {
  const copy = [...games];
  if (sortBy === 'popular') {
    copy.sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
  } else if (sortBy === 'newest') {
    copy.sort((a, b) => {
      const ta = toMillis(a.createdAt);
      const tb = toMillis(b.createdAt);
      return tb - ta;
    });
  } else {
    copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  return copy;
}

export function toMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'object' && val !== null && 'seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
    return (val as { seconds: number }).seconds * 1000;
  }
  return 0;
}

export async function fetchCategories(): Promise<{ categories: Category[]; fromFirestore: boolean }> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), orderBy('displayOrder', 'asc'), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { categories: DEFAULT_CATEGORIES as Category[], fromFirestore: false };
    }
    const items = snap.docs.map((d) => d.data() as Category);
    return { categories: items, fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedGames(options?: {
  maxCount?: number;
  category?: string;
  sortBy?: 'popular' | 'newest' | 'title';
}): Promise<{ games: Game[]; fromFirestore: boolean }> {
  const path = 'games';
  const maxCount = options?.maxCount ?? 300;
  const sortBy = options?.sortBy ?? 'popular';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(maxCount));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { games: [], fromFirestore: true };
    }
    let items = snap.docs
      .map((d) => d.data() as Game)
      .filter((g) => !isLegacyDemoGame(g));
    if (options?.category && options.category !== 'all') {
      items = items.filter((g) => g.category === options.category);
    }
    return { games: sortGames(items, sortBy), fromFirestore: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGamesPage(params: {
  pageSize: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  sortBy: 'popular' | 'newest';
}): Promise<{
  games: Game[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  fromFirestore: boolean;
}> {
  const path = 'games';
  const orderField = params.sortBy === 'popular' ? 'playCount' : 'createdAt';
  try {
    const constraints = [
      where('isPublished', '==', true),
      orderBy(orderField, 'desc'),
      orderBy(documentId(), 'asc'),
      ...(params.cursor ? [startAfter(params.cursor)] : []),
      limit(params.pageSize + 1),
    ];
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const hasMore = snap.docs.length > params.pageSize;
    const docs = hasMore ? snap.docs.slice(0, params.pageSize) : snap.docs;
    const games = docs
      .map((d) => d.data() as Game)
      .filter((g) => !isLegacyDemoGame(g));
    return {
      games,
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
      fromFirestore: true,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('index') || msg.includes('failed-precondition')) {
      const { games, fromFirestore } = await fetchPublishedGames({ maxCount: 250, sortBy: params.sortBy });
      return { games, lastDoc: null, hasMore: false, fromFirestore };
    }
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchGameBySlug(slug: string): Promise<Game | null> {
  const path = 'games';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const found = snap.docs[0].data() as Game;
      return isLegacyDemoGame(found) ? null : found;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/general';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'general'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS as SiteSettings;
    }
    const data = snap.data() as SiteSettings;
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      adConfig: {
        ...DEFAULT_SITE_SETTINGS.adConfig!,
        ...(data.adConfig || {}),
      },
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.socialLinks,
        ...(data.socialLinks || {}),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---------------------------------------------------------------------------
// User Profile, Admin Check, Favorites, and Play History
// ---------------------------------------------------------------------------

export async function checkIsAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(params: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
}): Promise<UserProfile | null> {
  const path = `users/${params.uid}`;
  try {
    const ref = doc(db, 'users', params.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    if (!params.emailVerified) {
      return null;
    }
    const profile: UserProfile = {
      uid: params.uid,
      email: params.email,
      displayName: params.displayName.slice(0, 80) || 'Player',
      photoURL: params.photoURL || '',
      role: 'user',
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return { ...profile, createdAt: Date.now(), updatedAt: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateOwnProfile(uid: string, displayName: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserFavorites(uid: string): Promise<FavoriteRecord[]> {
  const path = 'favorites';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as FavoriteRecord)
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function isGameFavorited(uid: string, gameId: string): Promise<boolean> {
  const favId = `${uid}_${gameId}`;
  const path = `favorites/${favId}`;
  try {
    const snap = await getDoc(doc(db, 'favorites', favId));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function toggleFavorite(game: Game): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error('Please sign in with a verified email to save favorites.');
  }
  const favId = `${user.uid}_${game.id}`;
  const path = `favorites/${favId}`;
  try {
    const ref = doc(db, 'favorites', favId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      uid: user.uid,
      gameId: game.id,
      gameSlug: game.slug,
      gameTitle: game.title.slice(0, 100),
      gameThumbnail: game.thumbnailUrl || '',
      gameCategory: game.category,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function getGuestPlayHistory(): PlayHistoryRecord[] {
  try {
    const raw = localStorage.getItem(GUEST_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestPlayHistory(game: Game): void {
  try {
    const list = getGuestPlayHistory().filter((item) => item.gameId !== game.id);
    const existing = getGuestPlayHistory().find((item) => item.gameId === game.id);
    const next: PlayHistoryRecord = {
      uid: 'guest',
      gameId: game.id,
      gameSlug: game.slug,
      gameTitle: game.title,
      gameThumbnail: game.thumbnailUrl || '',
      gameCategory: game.category,
      playCount: (existing?.playCount || 0) + 1,
      lastPlayedAt: Date.now(),
    };
    localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify([next, ...list].slice(0, 20)));
  } catch {
    // Ignore storage quota issues
  }
}

export async function fetchUserPlayHistory(uid: string): Promise<PlayHistoryRecord[]> {
  const path = 'playHistory';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as PlayHistoryRecord)
      .sort((a, b) => toMillis(b.lastPlayedAt) - toMillis(a.lastPlayedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordGamePlay(game: Game): Promise<void> {
  saveGuestPlayHistory(game);
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const gameRef = doc(db, 'games', game.id);
  const gameSnap = await getDoc(gameRef);
  if (!gameSnap.exists()) return;

  const histId = `${user.uid}_${game.id}`;
  const histPath = `playHistory/${histId}`;
  try {
    await updateDoc(gameRef, {
      playCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `games/${game.id}`);
  }

  try {
    const histRef = doc(db, 'playHistory', histId);
    const histSnap = await getDoc(histRef);
    if (!histSnap.exists()) {
      await setDoc(histRef, {
        uid: user.uid,
        gameId: game.id,
        gameSlug: game.slug,
        gameTitle: game.title.slice(0, 100),
        gameThumbnail: game.thumbnailUrl || '',
        gameCategory: game.category,
        playCount: 1,
        lastPlayedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(histRef, {
        gameSlug: game.slug,
        gameTitle: game.title.slice(0, 100),
        gameThumbnail: game.thumbnailUrl || '',
        gameCategory: game.category,
        playCount: increment(1),
        lastPlayedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, histPath);
  }
}

// ---------------------------------------------------------------------------
// Admin Operations (Enforced Server-Side by firestore.rules)
// ---------------------------------------------------------------------------

export async function fetchAllGamesAdmin(maxLimit = 1000): Promise<Game[]> {
  const path = 'games';
  try {
    const snap = await getDocs(query(collection(db, path), limit(maxLimit)));
    return snap.docs
      .map((d) => d.data() as Game)
      .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function detectLegacyDemoGamesAdmin(): Promise<Game[]> {
  const found = new Map<string, Game>();
  try {
    // Targeted single query for the 10 known demo game IDs (Firestore 'in' supports up to 30)
    const [idSnap, providerSnap] = await Promise.all([
      getDocs(query(collection(db, 'games'), where(documentId(), 'in', [...LEGACY_DEMO_GAME_IDS]))),
      getDocs(query(collection(db, 'games'), where('provider', '==', 'GameWorld Originals'), limit(100))),
    ]);
    for (const d of [...idSnap.docs, ...providerSnap.docs]) {
      const g = d.data() as Game;
      if (isLegacyDemoGame(g)) {
        found.set(g.id, g);
      }
    }
    return Array.from(found.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'games');
  }
}

export async function cleanupLegacyDemoGamesAdmin(extraLoadedGames?: Game[]): Promise<{
  deletedCount: number;
  deletedIds: string[];
}> {
  const targets = new Map<string, Game>();
  const detected = await detectLegacyDemoGamesAdmin();
  for (const g of detected) {
    targets.set(g.id, g);
  }
  if (extraLoadedGames) {
    for (const g of extraLoadedGames) {
      if (isLegacyDemoGame(g)) {
        targets.set(g.id, g);
      }
    }
  }

  const ids = Array.from(targets.keys());
  if (ids.length === 0) {
    return { deletedCount: 0, deletedIds: [] };
  }

  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    const batch = writeBatch(db);
    for (const id of chunk) {
      batch.delete(doc(db, 'games', id));
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'games');
    }
  }

  return { deletedCount: ids.length, deletedIds: ids };
}

export async function ensureCategoriesSeededAdmin(): Promise<void> {
  const existingSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  const missing = DEFAULT_CATEGORIES.filter((c) => !existingIds.has(c.id));
  if (missing.length === 0) return;

  const batch = writeBatch(db);
  for (const cat of missing) {
    batch.set(doc(db, 'categories', cat.id), {
      ...cat,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function saveGameAdmin(
  game: Omit<Game, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `games/${game.id}`;
  try {
    const ref = doc(db, 'games', game.id);
    if (isNew) {
      await setDoc(ref, {
        ...game,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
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
        tags: game.tags,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function bulkSetPublishedAdmin(
  games: Game[],
  isPublished: boolean
): Promise<number> {
  let updated = 0;
  for (let i = 0; i < games.length; i += 200) {
    const chunk = games.slice(i, i + 200);
    const batch = writeBatch(db);
    for (const g of chunk) {
      batch.update(doc(db, 'games', g.id), {
        isPublished,
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      updated += chunk.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'games');
    }
  }
  return updated;
}

export async function deleteGameAdmin(gameId: string): Promise<void> {
  const path = `games/${gameId}`;
  try {
    await deleteDoc(doc(db, 'games', gameId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function batchImportGamesAdmin(
  games: Omit<Game, 'createdAt' | 'updatedAt'>[],
  options?: {
    existingGameIds?: Set<string>;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<{ imported: number; failed: string[] }> {
  await ensureCategoriesSeededAdmin();

  const existingIds = options?.existingGameIds ?? new Set<string>();
  const failed: string[] = [];
  let imported = 0;
  // Firestore batches hold up to 500 operations; chunk by 200 for safety
  for (let i = 0; i < games.length; i += 200) {
    const chunk = games.slice(i, i + 200);
    const batch = writeBatch(db);
    for (const g of chunk) {
      const ref = doc(db, 'games', g.id);
      if (existingIds.has(g.id)) {
        batch.update(ref, {
          title: g.title,
          slug: g.slug,
          description: g.description,
          thumbnailUrl: g.thumbnailUrl,
          category: g.category,
          categoryName: g.categoryName,
          gameUrl: g.gameUrl,
          provider: g.provider,
          instructions: g.instructions,
          isPublished: Boolean(g.isPublished),
          isFeatured: Boolean(g.isFeatured),
          isRecommended: Boolean(g.isRecommended),
          playCount: g.playCount,
          tags: g.tags,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...g,
          isPublished: Boolean(g.isPublished),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    try {
      await batch.commit();
      imported += chunk.length;
      options?.onProgress?.(imported, games.length);
    } catch (error) {
      failed.push(error instanceof Error ? error.message : String(error));
    }
  }
  return { imported, failed };
}

export async function saveCategoryAdmin(
  cat: Omit<Category, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const path = `categories/${cat.id}`;
  try {
    const ref = doc(db, 'categories', cat.id);
    if (isNew) {
      await setDoc(ref, {
        ...cat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconName: cat.iconName,
        displayOrder: cat.displayOrder,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserStatusAdmin(uid: string, status: UserStatus): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAdminsList(): Promise<AdminGrant[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => d.data() as AdminGrant);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantAdminAccess(targetUid: string, targetEmail: string): Promise<void> {
  const current = auth.currentUser;
  if (!current) throw new Error('Not signed in');
  const path = `admins/${targetUid}`;
  try {
    await setDoc(doc(db, 'admins', targetUid), {
      uid: targetUid,
      email: targetEmail,
      grantedBy: current.uid,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', targetUid), {
      role: 'admin',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeAdminAccess(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
    await updateDoc(doc(db, 'users', targetUid), {
      role: 'user',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettingsAdmin(settings: Omit<SiteSettings, 'updatedAt'>): Promise<void> {
  const path = 'siteSettings/general';
  try {
    await setDoc(doc(db, 'siteSettings', 'general'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function computeAdminDashboardStats(params: {
  games: Game[];
  usersCount: number;
  categoriesCount: number;
}): {
  publishedGames: number;
  draftGames: number;
  totalUsers: number;
  totalCategories: number;
  totalPlays: number;
} {
  let publishedGames = 0;
  let draftGames = 0;
  let totalPlays = 0;
  for (const g of params.games) {
    if (g.isPublished) publishedGames++;
    else draftGames++;
    totalPlays += Number(g.playCount) || 0;
  }
  return {
    publishedGames,
    draftGames,
    totalUsers: params.usersCount,
    totalCategories: params.categoriesCount,
    totalPlays,
  };
}

export async function getAdminDashboardStats(): Promise<{
  publishedGames: number;
  draftGames: number;
  totalUsers: number;
  totalCategories: number;
  totalPlays: number;
}> {
  try {
    const [gamesSnap, usersSnap, catsSnap] = await Promise.all([
      getDocs(query(collection(db, 'games'), limit(2500))),
      getDocs(query(collection(db, 'users'), limit(500))),
      getDocs(query(collection(db, 'categories'), limit(100))),
    ]);
    return computeAdminDashboardStats({
      games: gamesSnap.docs.map((d) => d.data() as Game),
      usersCount: usersSnap.size,
      categoriesCount: catsSnap.size,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'games');
  }
}

export async function syncCategoriesAndSettingsAdmin(): Promise<{ categoriesCount: number }> {
  try {
    const existingSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      if (existingIds.has(cat.id)) {
        batch.update(ref, {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          iconName: cat.iconName,
          displayOrder: cat.displayOrder,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    batch.set(doc(db, 'siteSettings', 'general'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
  return { categoriesCount: DEFAULT_CATEGORIES.length };
}
