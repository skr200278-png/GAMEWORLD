import { useMemo, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { getCategoryTheme } from '../lib/categoryThemes';

export function CategoriesPage() {
  const { categories, games } = usePortal();

  const countByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of games) {
      map.set(g.category, (map.get(g.category) || 0) + 1);
    }
    return map;
  }, [games]);

  return (
    <>
      <SeoHead
        title="Game Categories – GAMEWORLD"
        description="Browse all 15 HTML5 game genres on GAMEWORLD including Action, Adventure, Racing, Sports, Puzzle, Strategy, and Card Games."
      />

      <div className="bg-[#120a22] py-8 sm:py-12 border-b border-purple-950">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
            <Sparkles className="h-4 w-4 text-purple-400" />
            Genre Catalog
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Game Categories
          </h1>
          <p className="mt-2 text-sm text-purple-200">
            Explore curated browser games organized across 15 distinct genres with unique color identities.
          </p>
        </div>
      </div>

      <div className="bg-[#060913] py-10 sm:py-14">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const count = countByCat.get(cat.slug) || 0;
              const theme = getCategoryTheme(cat.slug);
              const cardVars = {
                '--cat-border': theme.borderTint,
                '--cat-border-hover': theme.hoverBorder,
                '--cat-shadow-hover': theme.hoverShadow,
              } as CSSProperties;

              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  style={cardVars}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border [border-color:var(--cat-border)] bg-[#0d1527] p-6 transition-all duration-200 hover:-translate-y-1 hover:[border-color:var(--cat-border-hover)] hover:[box-shadow:var(--cat-shadow-hover)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[4px] opacity-90 transition-opacity group-hover:opacity-100"
                    style={{ background: theme.topAccentGradient }}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl border shadow-md transition-transform duration-200 group-hover:scale-110"
                        style={{
                          backgroundColor: theme.badgeBg,
                          borderColor: theme.badgeBorder,
                          color: theme.readableText,
                        }}
                      >
                        <CategoryIcon name={cat.iconName} className="h-6 w-6" />
                      </span>
                      <span
                        className="rounded-xl border px-3 py-1 text-xs font-mono font-bold tabular-nums shadow-sm"
                        style={{
                          backgroundColor: theme.badgeBg,
                          borderColor: theme.badgeBorder,
                          color: theme.readableText,
                        }}
                      >
                        {count} {count === 1 ? 'game' : 'games'}
                      </span>
                    </div>
                    <h2 className="mt-5 font-display text-xl font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {cat.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {cat.description}
                    </p>
                  </div>

                  <div
                    className="mt-6 inline-flex items-center gap-2 text-xs font-bold transition-transform duration-200 group-hover:translate-x-1"
                    style={{ color: theme.readableText }}
                  >
                    Browse {cat.name}
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
