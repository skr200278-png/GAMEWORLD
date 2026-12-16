import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { GameCard } from '../components/GameCard';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { getCategoryTheme } from '../lib/categoryThemes';
import { toMillis } from '../services/firestoreService';

export function CategoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { categories, games } = usePortal();
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'title'>('popular');

  const category = categories.find((c) => c.slug === slug);
  const theme = getCategoryTheme(slug);

  const categoryGames = useMemo(() => {
    const filtered = games.filter((g) => g.category === slug);
    return [...filtered].sort((a, b) => {
      if (sortBy === 'popular') return (b.playCount || 0) - (a.playCount || 0);
      if (sortBy === 'newest') return toMillis(b.createdAt) - toMillis(a.createdAt);
      return a.title.localeCompare(b.title);
    });
  }, [games, slug, sortBy]);

  if (!category) {
    return (
      <div className="bg-[#060913] py-16 text-center">
        <div className="mx-auto max-w-lg px-4">
          <h1 className="font-display text-2xl font-bold text-white">Category Not Found</h1>
          <p className="mt-2 text-sm text-slate-300">The requested game category does not exist.</p>
          <Link
            to="/categories"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${category.name} Games – GAMEWORLD`}
        description={category.description}
      />

      {/* Header Banner (Dark Purple bg-[#120a22]) */}
      <div className="bg-[#120a22] py-8 sm:py-10 border-b border-purple-950">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Categories
          </Link>

          <div
            className="relative mt-4 overflow-hidden rounded-3xl border bg-[#190e32] p-6 sm:p-8"
            style={{
              borderColor: theme.borderTint,
              boxShadow: theme.hoverShadow,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-90"
              style={{ background: theme.ambientGlow }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[4px]"
              style={{ background: theme.topAccentGradient }}
            />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-lg"
                  style={{
                    backgroundColor: theme.badgeBg,
                    borderColor: theme.badgeBorder,
                    color: theme.readableText,
                  }}
                >
                  <CategoryIcon name={category.iconName} className="h-7 w-7" />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {category.name} Games
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-purple-100">{category.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 rounded-2xl border border-purple-900/60 bg-[#120a22]/90 p-1 self-start sm:self-auto shadow-md">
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
                      sortBy === tab.id
                        ? { background: theme.buttonGradient, color: theme.buttonText }
                        : undefined
                    }
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      sortBy === tab.id ? 'shadow-md' : 'text-purple-200 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Games Grid Section (Deep Navy bg-[#060913]) */}
      <div className="bg-[#060913] py-10 sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          {categoryGames.length === 0 ? (
            <div className="rounded-3xl border border-slate-800 bg-[#0d1527] p-12 text-center shadow-xl">
              <h2 className="font-display text-xl font-bold text-white">
                No {category.name} games published yet
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                New authorized HTML5 games for {category.name} can be added or imported by an administrator.
              </p>
              <Link
                to="/games"
                style={{ background: theme.buttonGradient, color: theme.buttonText }}
                className="mt-6 inline-flex items-center rounded-xl px-6 py-2.5 text-sm font-bold shadow-xl hover:opacity-90"
              >
                Browse All Games
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categoryGames.map((game) => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
