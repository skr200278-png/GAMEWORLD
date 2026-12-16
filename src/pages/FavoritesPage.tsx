import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Trash2 } from 'lucide-react';
import { GameArtwork } from '../components/GameArtwork';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { getCategoryTheme } from '../lib/categoryThemes';
import { fetchUserFavorites, toggleFavorite } from '../services/firestoreService';
import type { FavoriteRecord } from '../types';

export function FavoritesPage() {
  const { user, authReady } = useAuth();
  const { games } = usePortal();
  const { showToast } = useToast();
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    void fetchUserFavorites(user.uid)
      .then(setFavorites)
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  }, [user, authReady]);

  const handleRemove = async (fav: FavoriteRecord) => {
    const matched = games.find((g) => g.id === fav.gameId) || {
      id: fav.gameId,
      slug: fav.gameSlug,
      title: fav.gameTitle,
      thumbnailUrl: fav.gameThumbnail,
      category: fav.gameCategory,
      categoryName: fav.gameCategory,
      description: '',
      gameUrl: '',
      provider: 'GameWorld',
      instructions: '',
      isPublished: true,
      isFeatured: false,
      isRecommended: false,
      playCount: 0,
      tags: [],
    };
    try {
      await toggleFavorite(matched);
      setFavorites((prev) => prev.filter((item) => item.gameId !== fav.gameId));
      showToast(`${fav.gameTitle} removed from favorites.`, 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to remove favorite.', 'error');
    }
  };

  return (
    <>
      <SeoHead
        title="Favorite Games – GAMEWORLD"
        description="Access your saved favorite HTML5 games on GAMEWORLD."
      />

      {/* Header (Dark Purple bg-[#120a22]) */}
      <div className="bg-[#120a22] py-8 sm:py-10 border-b border-purple-950">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="rounded-3xl border border-purple-900/50 bg-[#190e32] p-6 sm:p-8 shadow-xl">
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Favorite Games
            </h1>
            <p className="mt-1.5 text-sm text-purple-200">
              Quick access to the games you bookmarked across sessions.
            </p>
          </div>
        </div>
      </div>

      {/* Content (Deep Navy bg-[#060913]) */}
      <div className="bg-[#060913] py-10 sm:py-14 min-h-[600px]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          {!user ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-slate-800 bg-[#0d1527] p-10 text-center shadow-xl">
              <Heart className="mx-auto h-10 w-10 text-emerald-400" />
              <h2 className="mt-4 font-display text-xl font-bold text-white">
                Sign in to view your favorites
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Create a free account or sign in to save games across devices.
              </p>
              <Link
                to="/login"
                className="mt-6 inline-flex items-center rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95"
              >
                Sign In
              </Link>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] rounded-2xl border border-slate-800 bg-[#0d1527] animate-pulse"
                />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-slate-800 bg-[#0d1527] p-10 text-center shadow-xl">
              <h2 className="font-display text-xl font-bold text-white">No favorites saved yet</h2>
              <p className="mt-2 text-sm text-slate-300">
                Tap the heart icon on any game card or game page to bookmark it here.
              </p>
              <Link
                to="/games"
                className="mt-6 inline-flex items-center rounded-xl bg-gradient-to-r from-blue-600 to-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95"
              >
                Explore Games
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {favorites.map((fav) => {
                const theme = getCategoryTheme(fav.gameCategory);
                const cardVars = {
                  '--fav-border': theme.borderTint,
                  '--fav-border-hover': theme.hoverBorder,
                  '--fav-shadow-hover': theme.hoverShadow,
                } as CSSProperties;

                return (
                  <div
                    key={fav.gameId}
                    style={cardVars}
                    className="group overflow-hidden rounded-2xl border [border-color:var(--fav-border)] bg-[#0d1527] transition-all duration-200 hover:-translate-y-1 hover:[border-color:var(--fav-border-hover)] hover:[box-shadow:var(--fav-shadow-hover)] shadow-md"
                  >
                    <div
                      aria-hidden="true"
                      className="h-[4px] w-full"
                      style={{ background: theme.topAccentGradient }}
                    />
                    <Link to={`/game/${fav.gameSlug}`} className="block aspect-[4/3] overflow-hidden">
                      <GameArtwork
                        src={fav.gameThumbnail}
                        title={fav.gameTitle}
                        category={fav.gameCategory}
                      />
                    </Link>
                    <div className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <Link
                          to={`/game/${fav.gameSlug}`}
                          className="block truncate font-display text-sm font-bold text-white hover:text-cyan-300 transition-colors"
                        >
                          {fav.gameTitle}
                        </Link>
                        <p
                          className="mt-0.5 text-xs font-semibold capitalize"
                          style={{ color: theme.readableText }}
                        >
                          {fav.gameCategory.replace('-', ' ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          to={`/game/${fav.gameSlug}`}
                          aria-label={`Play ${fav.gameTitle}`}
                          style={{
                            background: theme.buttonGradient,
                            color: theme.buttonText,
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl shadow-md transition-transform hover:scale-110"
                        >
                          <Play className="h-4 w-4 fill-current" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(fav)}
                          aria-label={`Remove ${fav.gameTitle}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60 text-slate-300 hover:border-red-500 hover:text-red-300 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
