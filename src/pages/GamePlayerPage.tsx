import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  Heart,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { AdPlacementSlot } from '../components/AdPlacementSlot';
import { GameArtwork } from '../components/GameArtwork';
import { GameCard } from '../components/GameCard';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { getGameAtmosphere } from '../lib/categoryThemes';
import { isSafeExternalHttpsUrl, isSafeGameSourceUrl } from '../lib/validation';
import {
  fetchGameBySlug,
  isGameFavorited,
  recordGamePlay,
  toggleFavorite,
} from '../services/firestoreService';
import type { Game } from '../types';

export function GamePlayerPage() {
  const { slug } = useParams<{ slug: string }>();
  const { games } = usePortal();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const playerShellRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setIframeError(false);
    setReloadNonce(0);
    setLoading(true);

    const cached = games.find((g) => g.slug === slug) || null;
    if (cached) {
      setGame(cached);
      setLoading(false);
      return;
    }

    if (!slug) {
      setLoading(false);
      return;
    }

    void fetchGameBySlug(slug)
      .then((found) => setGame(found))
      .catch(() => setGame(null))
      .finally(() => setLoading(false));
  }, [slug, games]);

  useEffect(() => {
    if (!user || !game) {
      setFavorited(false);
      return;
    }
    void isGameFavorited(user.uid, game.id)
      .then(setFavorited)
      .catch(() => setFavorited(false));
  }, [user, game]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const atmosphere = useMemo(() => {
    return getGameAtmosphere(game?.category, game?.slug);
  }, [game?.category, game?.slug]);

  const hasValidSource = useMemo(() => {
    if (!game || !game.gameUrl) return false;
    return isSafeGameSourceUrl(game.gameUrl);
  }, [game]);

  const isExternalSource = Boolean(game?.gameUrl && isSafeExternalHttpsUrl(game.gameUrl));

  const sameCategoryGames = useMemo(() => {
    if (!game) return [];
    return games.filter((g) => g.category === game.category && g.id !== game.id).slice(0, 4);
  }, [games, game]);

  const relatedGames = useMemo(() => {
    if (!game) return [];
    const sameCatIds = new Set(sameCategoryGames.map((g) => g.id));
    return games
      .filter((g) => g.id !== game.id && !sameCatIds.has(g.id))
      .slice(0, 4);
  }, [games, game, sameCategoryGames]);

  const handleStartPlay = () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showToast('You are currently offline. Internet connection is required to load and play online HTML5 games.', 'error');
      return;
    }
    if (!game || !hasValidSource) return;
    setIframeError(false);
    setIsPlaying(true);
    void recordGamePlay(game);
  };

  const handleRestart = () => {
    if (!isPlaying) {
      handleStartPlay();
      return;
    }
    setIframeError(false);
    setReloadNonce((n) => n + 1);
  };

  const handleToggleFullscreen = async () => {
    const el = playerShellRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Fullscreen is restricted by your browser in this view.', 'info');
    }
  };

  const handleToggleFavorite = async () => {
    if (!game) return;
    if (!user) {
      showToast('Sign in to save favorite games to your account.', 'info');
      return;
    }
    try {
      const added = await toggleFavorite(game);
      setFavorited(added);
      showToast(
        added ? `${game.title} saved to favorites.` : `${game.title} removed from favorites.`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update favorites.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-[#120a22] py-12">
        <div className="mx-auto max-w-[1320px] px-4">
          <div className="aspect-video w-full rounded-3xl border border-purple-900 bg-[#190e32] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="bg-[#120a22] py-20 text-center">
        <div className="mx-auto max-w-lg px-4">
          <h1 className="font-display text-2xl font-bold text-white">Game Not Found</h1>
          <p className="mt-2 text-sm text-purple-200">This title may have been unpublished or moved.</p>
          <Link
            to="/games"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-lg"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse All Games
          </Link>
        </div>
      </div>
    );
  }

  const { theme } = atmosphere;

  return (
    <>
      <SeoHead title={`${game.title} – Play on GAMEWORLD`} description={game.description} />

      {/* Section 1: Game Player Stage (Dark Purple bg-[#120a22]) */}
      <section className="bg-[#120a22] py-8 sm:py-10 border-b border-purple-950 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-85"
          style={{ background: atmosphere.stageBackdrop }}
        />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6">
          {/* Breadcrumb */}
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-purple-200">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true" className="text-purple-400">/</span>
            <Link
              to={`/category/${game.category}`}
              style={{ color: theme.readableText }}
              className="font-bold hover:underline"
            >
              {game.categoryName}
            </Link>
            <span aria-hidden="true" className="text-purple-400">/</span>
            <span className="text-white font-medium">{game.title}</span>
          </div>

          {/* Game Title & Action Toolbar */}
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-extrabold text-white sm:text-4xl drop-shadow-md">
                  {game.title}
                </h1>
                <Link
                  to={`/category/${game.category}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold tracking-wide shadow-sm"
                  style={{
                    backgroundColor: theme.badgeBg,
                    borderColor: theme.badgeBorder,
                    color: theme.readableText,
                  }}
                >
                  {game.categoryName}
                </Link>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-purple-200 font-medium">
                <span>{game.provider}</span>
                <span aria-hidden="true" className="mx-2 text-purple-400">·</span>
                <span className="font-mono font-bold tabular-nums" style={{ color: atmosphere.subtitleAccent }}>
                  {(game.playCount || 0).toLocaleString()} plays
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`inline-flex h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-bold transition-all whitespace-nowrap shrink-0 shadow-md ${
                  favorited
                    ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-200'
                    : 'border-purple-500/30 bg-[#190e32]/90 text-purple-100 hover:border-purple-400 hover:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${favorited ? 'fill-current' : ''}`} />
                {favorited ? 'Favorited' : 'Favorite'}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                disabled={!hasValidSource}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-purple-500/30 bg-[#190e32]/90 px-4 text-sm font-bold text-purple-100 hover:border-purple-400 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 shadow-md"
              >
                <RotateCcw className="h-4 w-4" />
                Restart
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                disabled={!isPlaying}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-purple-500/30 bg-[#190e32]/90 px-4 text-sm font-bold text-purple-100 hover:border-purple-400 hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 shadow-md"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </button>
            </div>
          </div>

          {/* Responsive Game Player Stage */}
          <div
            ref={playerShellRef}
            style={{
              borderColor: atmosphere.stageBorder,
              boxShadow: atmosphere.stageGlow,
            }}
            className="relative min-h-[300px] sm:min-h-0 aspect-[16/10] w-full overflow-hidden rounded-3xl border bg-[#080d1a] sm:aspect-[16/9]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[4px]"
              style={{ background: theme.topAccentGradient }}
            />

            {!hasValidSource ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h2 className="font-display text-lg font-bold text-white">Game Source Not Configured</h2>
                <p className="mt-2 max-w-md text-sm text-slate-300">
                  This record does not have a verified HTML5 embed URL yet. An administrator can assign an authorized game URL in the Admin Dashboard.
                </p>
              </div>
            ) : iframeError ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <h2 className="font-display text-lg font-bold text-white">Unable to Load Game Frame</h2>
                <p className="mt-2 max-w-md text-sm text-slate-300">
                  The game source failed to load or blocked embedding inside this viewport.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRestart}
                    style={{
                      background: theme.buttonGradient,
                      color: theme.buttonText,
                    }}
                    className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-lg"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retry
                  </button>
                  {isExternalSource && (
                    <a
                      href={game.gameUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                    >
                      Open Source
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ) : !isPlaying ? (
              <div className="relative flex h-full w-full items-center justify-center p-4 sm:p-6">
                <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
                  <GameArtwork
                    src={game.thumbnailUrl}
                    title={game.title}
                    category={game.category}
                    priority
                    className="h-full w-full object-cover opacity-60"
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: atmosphere.overlayGradient }}
                />
                <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
                  <span
                    className="mb-2.5 sm:mb-3 inline-flex items-center rounded-xl border px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-widest backdrop-blur-md shadow-lg"
                    style={{
                      backgroundColor: theme.badgeBg,
                      borderColor: theme.badgeBorder,
                      color: theme.readableText,
                    }}
                  >
                    {game.categoryName}
                  </span>
                  <h2 className="font-display text-2xl font-extrabold leading-tight text-white drop-shadow-xl sm:text-4xl lg:text-5xl line-clamp-2 [overflow-wrap:anywhere]">
                    {game.title}
                  </h2>
                  <p className="mt-2 sm:mt-3 max-w-md text-xs sm:text-base text-purple-100 font-medium">
                    Instant HTML5 · {game.provider}
                  </p>
                  <button
                    type="button"
                    onClick={handleStartPlay}
                    style={{
                      background: theme.buttonGradient,
                      color: theme.buttonText,
                    }}
                    className="mt-5 sm:mt-7 inline-flex h-12 sm:h-14 items-center gap-2.5 sm:gap-3 rounded-2xl px-7 sm:px-9 text-base sm:text-lg font-extrabold shadow-2xl transition-transform duration-200 hover:scale-105"
                  >
                    <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-current" />
                    Let's Play!
                  </button>
                </div>
              </div>
            ) : (
              <iframe
                key={`${game.id}_${reloadNonce}`}
                src={game.gameUrl}
                title={game.title}
                sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; gamepad"
                referrerPolicy="no-referrer"
                onError={() => setIframeError(true)}
                className="h-full w-full border-0 bg-[#000000] object-contain"
              />
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Details & Recommendations (Deep Navy bg-[#060913]) */}
      <section className="bg-[#060913] py-10 sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div
                className="rounded-3xl border bg-[#0d1527] p-6 sm:p-8 shadow-xl"
                style={{ borderColor: theme.borderTint }}
              >
                <h2 className="font-display text-xl font-bold text-white">About {game.title}</h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">{game.description}</p>
              </div>

              <div
                className="rounded-3xl border bg-[#0d1527] p-6 sm:p-8 shadow-xl"
                style={{ borderColor: theme.borderTint }}
              >
                <h2 className="font-display text-xl font-bold text-white">How to Play</h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-200">
                  {game.instructions || 'Follow the on-screen controls inside the game frame to play.'}
                </p>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-4">
              <div
                className="rounded-3xl border bg-[#0d1527] p-6 sm:p-8 shadow-xl"
                style={{ borderColor: theme.borderTint }}
              >
                <h2 className="font-display text-lg font-bold text-white">Game Details</h2>
                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
                    <dt className="text-slate-400 font-medium">Category</dt>
                    <dd>
                      <Link
                        to={`/category/${game.category}`}
                        style={{ color: theme.readableText }}
                        className="font-bold hover:underline"
                      >
                        {game.categoryName}
                      </Link>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
                    <dt className="text-slate-400 font-medium">Provider</dt>
                    <dd className="font-bold text-white">{game.provider}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-400 font-medium">Recorded Plays</dt>
                    <dd
                      className="font-mono font-bold tabular-nums text-base"
                      style={{ color: atmosphere.subtitleAccent }}
                    >
                      {(game.playCount || 0).toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>

              <AdPlacementSlot slot="gamePageBanner" />
            </div>
          </div>

          {/* More from Same Category */}
          {sameCategoryGames.length > 0 && (
            <div className="mt-14">
              <div className="mb-6 flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold text-white">
                  More {game.categoryName} Games
                </h2>
                <Link
                  to={`/category/${game.category}`}
                  style={{ color: theme.readableText }}
                  className="text-sm font-bold hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {sameCategoryGames.map((item) => (
                  <GameCard key={item.id} game={item} />
                ))}
              </div>
            </div>
          )}

          {/* Related Games */}
          {relatedGames.length > 0 && (
            <div className="mt-14">
              <h2 className="mb-6 font-display text-2xl font-bold text-white">Related Games</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {relatedGames.map((item) => (
                  <GameCard key={item.id} game={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
