import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { AdPlacementSlot } from '../components/AdPlacementSlot';
import { CategoryIcon } from '../components/CategoryIcon';
import { GameArtwork } from '../components/GameArtwork';
import { GameCard } from '../components/GameCard';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { usePortal } from '../context/PortalContext';
import { getCategoryTheme } from '../lib/categoryThemes';
import { toMillis } from '../services/firestoreService';

export function HomePage() {
  const { games, categories, siteSettings, loading } = usePortal();
  const { isAdmin } = useAuth();
  const [selectedHeroSlug, setSelectedHeroSlug] = useState<string | null>(null);

  const featuredGames = useMemo(() => {
    const featured = games.filter((g) => g.isFeatured);
    return (featured.length > 0 ? featured : games).slice(0, 3);
  }, [games]);

  const heroGame = useMemo(() => {
    if (selectedHeroSlug) {
      const matched = featuredGames.find((g) => g.slug === selectedHeroSlug);
      if (matched) return matched;
    }
    return featuredGames[0] || games[0] || null;
  }, [featuredGames, games, selectedHeroSlug]);

  const heroTheme = useMemo(() => {
    return getCategoryTheme(heroGame?.category);
  }, [heroGame?.category]);

  const trendingGames = useMemo(() => {
    const featured = games.filter((g) => g.isFeatured);
    const rest = games.filter((g) => !g.isFeatured);
    return [...featured, ...rest].slice(0, 8);
  }, [games]);

  const popularGames = useMemo(() => {
    return [...games].sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 8);
  }, [games]);

  const recentGames = useMemo(() => {
    return [...games]
      .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
      .slice(0, 4);
  }, [games]);

  const recommendedGames = useMemo(() => {
    const rec = games.filter((g) => g.isRecommended);
    return (rec.length > 0 ? rec : games).slice(0, 4);
  }, [games]);

  const mostPlayedGames = useMemo(() => {
    return [...games].sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 5);
  }, [games]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of games) {
      map.set(g.category, (map.get(g.category) || 0) + 1);
    }
    return map;
  }, [games]);

  return (
    <>
      <SeoHead
        title={siteSettings.seoTitle || 'GAMEWORLD – Play More. Explore More.'}
        description={
          siteSettings.seoDescription ||
          'Play instant HTML5 games across action, racing, puzzle, sports, and strategy categories on GAMEWORLD.'
        }
      />

      <div className="flex flex-col">
        {/* Section 1: Hero (Dark Purple bg-[#120a22]) */}
        <section className="bg-[#120a22] py-8 sm:py-12 border-b border-purple-900/30">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            {heroGame ? (
              <div
                className="relative overflow-hidden rounded-3xl border bg-[#190e32]"
                style={{
                  borderColor: heroTheme.borderTint,
                  boxShadow: heroTheme.hoverShadow,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-90 transition-all duration-500"
                  style={{ background: heroTheme.ambientGlow }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[4px]"
                  style={{ background: heroTheme.topAccentGradient }}
                />

                <div className="relative grid items-stretch lg:grid-cols-12">
                  <div className="relative z-10 flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 lg:p-12">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold tracking-wide shadow-sm"
                        style={{
                          backgroundColor: heroTheme.badgeBg,
                          borderColor: heroTheme.badgeBorder,
                          color: heroTheme.readableText,
                        }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Featured · {heroGame.categoryName}
                      </span>
                      <span className="text-xs font-mono text-purple-200 tabular-nums">
                        {(heroGame.playCount || 0).toLocaleString()} plays
                      </span>
                    </div>

                    <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl [text-wrap:balance]">
                      {heroGame.title}
                    </h1>
                    <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-purple-100 sm:text-base line-clamp-2 sm:line-clamp-3">
                      {heroGame.description}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/game/${heroGame.slug}`}
                        className="inline-flex h-12 items-center gap-2 rounded-xl px-7 text-sm font-bold shadow-xl transition-transform duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                        style={{
                          background: heroTheme.buttonGradient,
                          color: heroTheme.buttonText,
                        }}
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Play Now
                      </Link>
                      <Link
                        to="/games"
                        className="inline-flex h-12 items-center gap-2 rounded-xl border border-purple-500/30 bg-[#221342]/90 px-6 text-sm font-semibold text-purple-100 hover:border-purple-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        Explore Games
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>

                    {featuredGames.length > 1 && (
                      <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-purple-500/20 pt-4">
                        <span className="mr-1 text-xs font-semibold text-purple-300">Spotlight:</span>
                        {featuredGames.map((item) => {
                          const itemTheme = getCategoryTheme(item.category);
                          const active = item.slug === heroGame.slug;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedHeroSlug(item.slug)}
                              style={
                                active
                                  ? {
                                      backgroundColor: itemTheme.badgeBg,
                                      borderColor: itemTheme.badgeBorder,
                                      color: itemTheme.readableText,
                                    }
                                  : undefined
                              }
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                                active
                                  ? 'shadow-md scale-105'
                                  : 'border-purple-900/50 bg-[#160c2b] text-purple-200 hover:border-purple-500/50 hover:text-white'
                              }`}
                            >
                              {item.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="relative min-h-[260px] sm:min-h-[350px] lg:col-span-6 lg:min-h-[430px]">
                    <GameArtwork
                      src={heroGame.thumbnailUrl}
                      title={heroGame.title}
                      category={heroGame.category}
                      priority
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#190e32] via-[#190e32]/20 to-transparent lg:bg-gradient-to-r lg:from-[#190e32] lg:via-[#190e32]/35 lg:to-transparent" />
                  </div>
                </div>
              </div>
            ) : loading ? (
              <div className="h-[380px] rounded-3xl border border-purple-900 bg-[#190e32] animate-pulse" />
            ) : (
              <div className="relative overflow-hidden rounded-3xl border border-purple-500/35 bg-[#190e32] p-8 sm:p-12 shadow-2xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-85"
                  style={{
                    background:
                      'radial-gradient(circle at 18% 20%, rgba(168,85,247,0.32), transparent 52%), radial-gradient(circle at 82% 80%, rgba(56,189,248,0.24), transparent 55%)',
                  }}
                />
                <div className="relative max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-200">
                    <Sparkles className="h-3.5 w-3.5" />
                    {siteSettings.siteName} Catalog
                  </span>
                  <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {siteSettings.tagline || 'Play More. Explore More.'}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-purple-100 sm:text-base">
                    {isAdmin
                      ? 'All demo games have been removed. Open the Admin Console to import the Playgama catalog as drafts and approve games to publish.'
                      : 'Fresh HTML5 games are currently being curated and reviewed for release. Explore our 15 game categories below or check back shortly.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 text-sm font-bold text-white shadow-lg hover:opacity-95"
                      >
                        Open Admin Console
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                    <Link
                      to="/categories"
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-purple-500/40 bg-[#221342] px-6 text-sm font-semibold text-purple-100 hover:border-purple-400 hover:text-white"
                    >
                      Browse Categories
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6">
          <AdPlacementSlot slot="homeBanner" showSmartlink />
        </div>

        {/* Section 2: Trending Games (Deep Navy bg-[#060913]) */}
        {games.length > 0 && (
        <section className="bg-[#060913] py-10 sm:py-14 border-b border-slate-800/60">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Trending Games
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Top-rated HTML5 titles ready to play instantly in your browser
                </p>
              </div>
              <Link
                to="/games"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-400 hover:text-orange-300 whitespace-nowrap shrink-0"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="scrollbar-thin flex gap-5 overflow-x-auto pb-4">
              {trendingGames.map((game) => (
                <GameCard key={game.id} game={game} compact />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Section 3: Popular Games (Dark Charcoal bg-[#0f1218]) */}
        {games.length > 0 && (
        <section className="bg-[#0f1218] py-10 sm:py-14 border-b border-slate-800/60">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Popular Games
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Most played player favorites across all platforms
                </p>
              </div>
              <Link
                to="/popular"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-400 hover:text-cyan-300 whitespace-nowrap shrink-0"
              >
                All popular
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {popularGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        </section>
        )}

        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6">
          <AdPlacementSlot slot="betweenSections" />
        </div>

        {/* Section 4: Recently Added (Dark Blue bg-[#081226]) */}
        {games.length > 0 && (
        <section className="bg-[#081226] py-10 sm:py-14 border-b border-blue-950">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Recently Added
                </h2>
                <p className="mt-1 text-sm text-blue-200">
                  Fresh HTML5 releases freshly added to the catalog
                </p>
              </div>
              <Link
                to="/new"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
              >
                See newest
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Section 5: Recommended Games (Dark Purple bg-[#120a22]) */}
        {games.length > 0 && (
        <section className="bg-[#120a22] py-10 sm:py-14 border-b border-purple-950">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Recommended for You
                </h2>
                <p className="mt-1 text-sm text-purple-200">
                  Hand-picked selections tailored to your gaming style
                </p>
              </div>
              <Link
                to="/games"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-pink-400 hover:text-pink-300 whitespace-nowrap shrink-0"
              >
                Browse catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendedGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        </section>
        )}

        {/* Section 6: Browse by Category (Deep Navy bg-[#060913]) */}
        <section className="bg-[#060913] py-10 sm:py-14 border-b border-slate-800/60">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Browse by Category
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Explore all 15 vibrant game genres with custom color palettes
                </p>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0"
              >
                All 15 categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {categories.map((cat) => {
                const count = categoryCounts.get(cat.slug) || 0;
                const catTheme = getCategoryTheme(cat.slug);
                const tileVars = {
                  '--cat-border': catTheme.borderTint,
                  '--cat-border-hover': catTheme.hoverBorder,
                  '--cat-shadow-hover': catTheme.hoverShadow,
                  '--cat-accent': catTheme.readableText,
                } as CSSProperties;

                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    style={tileVars}
                    className="group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border [border-color:var(--cat-border)] bg-[#0d1527] p-4 transition-all duration-200 hover:-translate-y-1 hover:[border-color:var(--cat-border-hover)] hover:[box-shadow:var(--cat-shadow-hover)]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-85 transition-opacity group-hover:opacity-100"
                      style={{ background: catTheme.topAccentGradient }}
                    />
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-md transition-transform duration-200 group-hover:scale-110"
                      style={{
                        backgroundColor: catTheme.badgeBg,
                        borderColor: catTheme.badgeBorder,
                        color: catTheme.readableText,
                      }}
                    >
                      <CategoryIcon name={cat.iconName} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold text-white transition-colors group-hover:[color:var(--cat-accent)]">
                        {cat.name}
                      </p>
                      <p className="text-xs text-slate-300 tabular-nums">
                        {count} {count === 1 ? 'game' : 'games'}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 7: Most Played Games (Dark Charcoal bg-[#0f1218]) */}
        {games.length > 0 && (
        <section className="bg-[#0f1218] py-10 sm:py-14">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Most Played Games
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Global player activity leaderboard
                </p>
              </div>
              <Link
                to="/popular"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
              >
                Full leaderboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="divide-y divide-slate-800/80 overflow-hidden rounded-3xl border border-slate-800/80 bg-[#141a28]">
              {mostPlayedGames.map((game, index) => {
                const rowTheme = getCategoryTheme(game.category);
                return (
                  <Link
                    key={game.id}
                    to={`/game/${game.slug}`}
                    className="group flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-[#1a2336] sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span
                        className="w-8 shrink-0 font-mono text-base font-extrabold tabular-nums"
                        style={{ color: rowTheme.readableText }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div
                        className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border bg-[#060913] shadow-md"
                        style={{ borderColor: rowTheme.borderTint }}
                      >
                        <GameArtwork
                          src={game.thumbnailUrl}
                          title={game.title}
                          category={game.category}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {game.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-300">
                          <span className="font-semibold" style={{ color: rowTheme.readableText }}>
                            {game.categoryName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate text-slate-400">{game.provider}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 shrink-0">
                      <span className="hidden text-xs font-mono text-slate-200 tabular-nums sm:inline">
                        {(game.playCount || 0).toLocaleString()} plays
                      </span>
                      <span
                        className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-bold shadow-lg transition-transform duration-200 group-hover:scale-105"
                        style={{
                          background: rowTheme.buttonGradient,
                          color: rowTheme.buttonText,
                        }}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Play
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
        )}
      </div>
    </>
  );
}
