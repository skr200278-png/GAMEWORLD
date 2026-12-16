import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { GameCard } from '../components/GameCard';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { getCategoryTheme } from '../lib/categoryThemes';
import {
  fetchUserFavorites,
  toggleFavorite,
  toMillis,
} from '../services/firestoreService';
import type { Game } from '../types';

const PAGE_SIZE = 24;

export function AllGamesPage({
  presetSort,
  pageTitle,
  pageDescription,
}: {
  presetSort?: 'popular' | 'newest';
  pageTitle?: string;
  pageDescription?: string;
}) {
  const { games, categories, loading } = usePortal();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [queryText, setQueryText] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'title'>(presetSort || 'popular');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    const catParam = searchParams.get('category');
    if (catParam) setSelectedCategory(catParam);
  }, [searchParams]);

  useEffect(() => {
    if (presetSort) setSortBy(presetSort);
  }, [presetSort]);

  useEffect(() => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    void fetchUserFavorites(user.uid)
      .then((favs) => setFavoriteIds(new Set(favs.map((f) => f.gameId))))
      .catch(() => {});
  }, [user]);

  const activeTheme = useMemo(() => {
    if (selectedCategory !== 'all') return getCategoryTheme(selectedCategory);
    return null;
  }, [selectedCategory]);

  const filteredGames = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    let result = games.filter((g) => {
      const catMatch = selectedCategory === 'all' || g.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.categoryName.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    result = [...result].sort((a, b) => {
      if (sortBy === 'popular') return (b.playCount || 0) - (a.playCount || 0);
      if (sortBy === 'newest') return toMillis(b.createdAt) - toMillis(a.createdAt);
      return a.title.localeCompare(b.title);
    });
    return result;
  }, [games, queryText, selectedCategory, sortBy]);

  const visibleGames = filteredGames.slice(0, visibleLimit);
  const hasMore = filteredGames.length > visibleLimit;

  const handleToggleFavorite = async (game: Game) => {
    if (!user) {
      showToast('Sign in to save games to your favorites.', 'info');
      return;
    }
    try {
      const added = await toggleFavorite(game);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (added) next.add(game.id);
        else next.delete(game.id);
        return next;
      });
      showToast(
        added ? `${game.title} added to favorites.` : `${game.title} removed from favorites.`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update favorite.', 'error');
    }
  };

  const title = pageTitle || 'All Games';
  const description =
    pageDescription || 'Search, filter, and play curated HTML5 browser games on GAMEWORLD.';

  return (
    <>
      <SeoHead title={`${title} – GAMEWORLD`} description={description} />

      {/* Header Banner (Dark Charcoal bg-[#0f1218]) */}
      <div className="bg-[#0f1218] py-8 sm:py-10 border-b border-slate-800/80">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div
            className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-slate-800 bg-[#161b22] p-6 sm:p-8 md:flex-row md:items-end md:justify-between shadow-xl"
            style={activeTheme ? { borderColor: activeTheme.borderTint } : undefined}
          >
            {activeTheme && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-90"
                style={{ background: activeTheme.ambientGlow }}
              />
            )}
            <div className="relative">
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{title}</h1>
              <p className="mt-1.5 text-sm text-slate-300">{description}</p>
            </div>
            <p className="relative text-xs font-mono font-bold text-slate-300 tabular-nums">
              Showing {visibleGames.length} of {filteredGames.length} games
            </p>
          </div>
        </div>
      </div>

      {/* Content Section (Dark Blue bg-[#081226]) */}
      <div className="bg-[#081226] py-10 sm:py-14 min-h-[600px]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          {/* Filter & Search Bar */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => {
                  const val = e.target.value;
                  setQueryText(val);
                  setVisibleLimit(PAGE_SIZE);
                  const next = new URLSearchParams(searchParams);
                  if (val.trim()) next.set('q', val);
                  else next.delete('q');
                  setSearchParams(next, { replace: true });
                }}
                placeholder="Search titles, categories, or tags..."
                className="h-11 w-full rounded-2xl border border-blue-900/60 bg-[#0d172e] pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none shadow-inner"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  className="h-11 rounded-2xl border border-blue-900/60 bg-[#0d172e] px-4 text-sm font-semibold text-white focus:border-cyan-400 focus:outline-none shadow-sm"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div
                role="group"
                aria-label="Sort games"
                className="flex items-center gap-1 rounded-2xl border border-blue-900/60 bg-[#0d172e] p-1 shadow-sm"
              >
                {(
                  [
                    { id: 'popular', label: 'Popular' },
                    { id: 'newest', label: 'Newest' },
                    { id: 'title', label: 'A–Z' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSortBy(tab.id)}
                    style={
                      sortBy === tab.id && activeTheme
                        ? { background: activeTheme.buttonGradient, color: activeTheme.buttonText }
                        : undefined
                    }
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      sortBy === tab.id
                        ? activeTheme
                          ? 'shadow-md'
                          : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[4/3] rounded-2xl border border-slate-800 bg-[#0d172e] animate-pulse"
                />
              ))}
            </div>
          ) : visibleGames.length === 0 ? (
            <div className="mt-10 rounded-3xl border border-blue-900/60 bg-[#0d172e] p-12 text-center shadow-xl">
              <h2 className="font-display text-xl font-bold text-white">No matching games</h2>
              <p className="mt-2 text-sm text-slate-300">
                Try clearing your search filter or switching to another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQueryText('');
                  setSelectedCategory('all');
                  setSearchParams({}, { replace: true });
                }}
                className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95 transition-opacity"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    isFavorited={favoriteIds.has(game.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                    className="rounded-2xl border border-blue-700/60 bg-[#0d172e] px-8 py-3 text-sm font-bold text-white shadow-lg hover:border-cyan-400 transition-colors"
                  >
                    Load More Games
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
