import React, { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Heart, MailWarning, RefreshCw, ShieldCheck } from 'lucide-react';
import { GameArtwork } from '../components/GameArtwork';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getCategoryTheme } from '../lib/categoryThemes';
import {
  fetchUserFavorites,
  fetchUserPlayHistory,
  getGuestPlayHistory,
} from '../services/firestoreService';
import type { FavoriteRecord, PlayHistoryRecord } from '../types';

export function ProfilePage() {
  const {
    user,
    userProfile,
    isAdmin,
    authReady,
    saveDisplayName,
    resendVerification,
    refreshUser,
  } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [history, setHistory] = useState<PlayHistoryRecord[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);

  useEffect(() => {
    if (user) {
      setDisplayName(userProfile?.displayName || user.displayName || '');
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setHistory(getGuestPlayHistory());
      setLoadingLists(false);
      return;
    }
    setLoadingLists(true);
    Promise.all([fetchUserFavorites(user.uid), fetchUserPlayHistory(user.uid)])
      .then(([favs, hist]) => {
        setFavorites(favs);
        setHistory(hist.length > 0 ? hist : getGuestPlayHistory());
      })
      .catch(() => {
        setHistory(getGuestPlayHistory());
      })
      .finally(() => setLoadingLists(false));
  }, [user, authReady]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await saveDisplayName(displayName);
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendVerification();
      showToast('Verification email sent. Check your inbox.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send email.', 'error');
    }
  };

  const handleRefreshVerification = async () => {
    try {
      await refreshUser();
      showToast('Account status refreshed.', 'info');
    } catch {
      showToast('Unable to refresh status.', 'error');
    }
  };

  const renderHistoryCard = (item: PlayHistoryRecord) => {
    const theme = getCategoryTheme(item.gameCategory);
    const vars = {
      '--card-border': theme.borderTint,
      '--card-border-hover': theme.hoverBorder,
      '--card-shadow-hover': theme.hoverShadow,
    } as CSSProperties;

    return (
      <Link
        key={item.gameId}
        to={`/game/${item.gameSlug}`}
        style={vars}
        className="overflow-hidden rounded-2xl border [border-color:var(--card-border)] bg-[#0d1527] transition-all duration-200 hover:-translate-y-1 hover:[border-color:var(--card-border-hover)] hover:[box-shadow:var(--card-shadow-hover)] shadow-md"
      >
        <div
          aria-hidden="true"
          className="h-[4px] w-full"
          style={{ background: theme.topAccentGradient }}
        />
        <div className="aspect-[4/3]">
          <GameArtwork
            src={item.gameThumbnail}
            title={item.gameTitle}
            category={item.gameCategory}
          />
        </div>
        <div className="p-4">
          <p className="truncate font-display text-sm font-bold text-white">{item.gameTitle}</p>
          <p className="mt-1 flex items-center justify-between gap-2 text-xs">
            <span className="capitalize font-bold" style={{ color: theme.readableText }}>
              {item.gameCategory.replace('-', ' ')}
            </span>
            <span className="text-slate-300 tabular-nums">
              {item.playCount} {item.playCount === 1 ? 'play' : 'plays'}
            </span>
          </p>
        </div>
      </Link>
    );
  };

  return (
    <>
      <SeoHead
        title="Player Profile – GAMEWORLD"
        description="Manage your GAMEWORLD profile, favorite games, and recently played titles."
      />

      {/* Header (Dark Charcoal bg-[#0f1218]) */}
      <div className="bg-[#0f1218] py-8 sm:py-10 border-b border-slate-800">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="rounded-3xl border border-slate-800 bg-[#161b22] p-6 sm:p-8 shadow-xl">
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Player Profile
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Manage your account settings, favorites, and play history.
            </p>
          </div>
        </div>
      </div>

      {/* Content (Dark Blue bg-[#081226]) */}
      <div className="bg-[#081226] py-10 sm:py-14 min-h-[600px]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          {!user ? (
            <div className="space-y-8">
              <div className="mx-auto max-w-xl rounded-3xl border border-slate-800 bg-[#0d172e] p-10 text-center shadow-xl">
                <h2 className="font-display text-xl font-bold text-white">Playing as Guest</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Sign in or create a free account to sync favorites and play history across devices.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <Link
                    to="/login"
                    className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500"
                  >
                    Create Account
                  </Link>
                </div>
              </div>

              {history.length > 0 && (
                <section>
                  <h2 className="mb-5 font-display text-2xl font-bold text-white">
                    Recently Played (This Browser)
                  </h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {history.map(renderHistoryCard)}
                  </div>
                </section>
              )}
            </div>
          ) : (
            <div className="space-y-10">
              {/* Verification Alert */}
              {!user.emailVerified && (
                <div className="flex flex-col gap-4 rounded-3xl border border-amber-500/35 bg-amber-500/10 p-6 sm:flex-row sm:items-center sm:justify-between shadow-xl">
                  <div className="flex items-start gap-3">
                    <MailWarning className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                    <div>
                      <h2 className="text-base font-bold text-white">Verify your email address</h2>
                      <p className="mt-1 text-xs sm:text-sm text-slate-200">
                        Cloud favorites and synced play history require email verification. Check your inbox.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleResend}
                      className="rounded-xl border border-amber-400/40 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/15"
                    >
                      Resend Link
                    </button>
                    <button
                      type="button"
                      onClick={handleRefreshVerification}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-md"
                    >
                      <RefreshCw className="h-4 w-4" />
                      I Verified
                    </button>
                  </div>
                </div>
              )}

              {/* Account Summary & Profile Form */}
              <div className="grid gap-6 lg:grid-cols-12">
                <form
                  onSubmit={handleSaveName}
                  className="rounded-3xl border border-slate-800 bg-[#0d172e] p-6 sm:p-8 lg:col-span-6 shadow-xl"
                >
                  <h2 className="font-display text-xl font-bold text-white">Account Details</h2>
                  <div className="mt-5 space-y-4">
                    <div>
                      <label htmlFor="profile-name" className="block text-xs font-bold text-slate-300">
                        Display Name
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        required
                        maxLength={80}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-2xl border border-blue-900/60 bg-[#070b15] px-4 text-sm text-white focus:border-cyan-400 focus:outline-none shadow-inner"
                      />
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-slate-300">Email</span>
                      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-white">
                        <span>{user.email}</span>
                        {user.emailVerified && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-label="Verified" />
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-3">
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-50"
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-2.5 text-sm font-bold text-emerald-300 hover:bg-emerald-500/20 shadow-md"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Open Admin Console
                        </Link>
                      )}
                    </div>
                  </div>
                </form>

                <div className="rounded-3xl border border-slate-800 bg-[#0d172e] p-6 sm:p-8 lg:col-span-6 shadow-xl">
                  <h2 className="font-display text-xl font-bold text-white">Activity Summary</h2>
                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-emerald-500/30 bg-[#070b15] p-5 shadow-md">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <Heart className="h-4 w-4 text-emerald-400" />
                        Saved Favorites
                      </div>
                      <p className="mt-3 font-mono text-3xl font-extrabold text-white tabular-nums">
                        {favorites.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-sky-500/30 bg-[#070b15] p-5 shadow-md">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                        <Clock className="h-4 w-4 text-sky-400" />
                        Recently Played
                      </div>
                      <p className="mt-3 font-mono text-3xl font-extrabold text-white tabular-nums">
                        {history.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Favorites Preview */}
              <section>
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">Favorite Games</h2>
                  <Link to="/favorites" className="text-sm font-bold text-cyan-400 hover:text-cyan-300">
                    Manage all
                  </Link>
                </div>
                {loadingLists ? (
                  <div className="h-32 rounded-3xl bg-[#0d172e] animate-pulse" />
                ) : favorites.length === 0 ? (
                  <p className="text-sm text-slate-300">
                    No favorite games saved yet. Explore the library and bookmark your top picks.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {favorites.slice(0, 4).map((fav) => {
                      const theme = getCategoryTheme(fav.gameCategory);
                      const vars = {
                        '--card-border': theme.borderTint,
                        '--card-border-hover': theme.hoverBorder,
                        '--card-shadow-hover': theme.hoverShadow,
                      } as CSSProperties;

                      return (
                        <Link
                          key={fav.gameId}
                          to={`/game/${fav.gameSlug}`}
                          style={vars}
                          className="overflow-hidden rounded-2xl border [border-color:var(--card-border)] bg-[#0d172e] transition-all duration-200 hover:-translate-y-1 hover:[border-color:var(--card-border-hover)] hover:[box-shadow:var(--card-shadow-hover)] shadow-md"
                        >
                          <div
                            aria-hidden="true"
                            className="h-[4px] w-full"
                            style={{ background: theme.topAccentGradient }}
                          />
                          <div className="aspect-[4/3]">
                            <GameArtwork
                              src={fav.gameThumbnail}
                              title={fav.gameTitle}
                              category={fav.gameCategory}
                            />
                          </div>
                          <div className="p-4">
                            <p className="truncate font-display text-sm font-bold text-white">
                              {fav.gameTitle}
                            </p>
                            <p
                              className="mt-1 text-xs font-bold capitalize"
                              style={{ color: theme.readableText }}
                            >
                              {fav.gameCategory.replace('-', ' ')}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Recently Played */}
              <section>
                <h2 className="mb-5 font-display text-2xl font-bold text-white">Recently Played</h2>
                {loadingLists ? (
                  <div className="h-32 rounded-3xl bg-[#0d172e] animate-pulse" />
                ) : history.length === 0 ? (
                  <p className="text-sm text-slate-300">
                    Launch any game on GAMEWORLD and your play history will appear here.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {history.slice(0, 8).map(renderHistoryCard)}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
