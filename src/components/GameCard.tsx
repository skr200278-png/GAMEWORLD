import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play } from 'lucide-react';
import { getCategoryTheme } from '../lib/categoryThemes';
import { GameArtwork } from './GameArtwork';
import type { Game } from '../types';

interface GameCardProps {
  game: Game;
  isFavorited?: boolean;
  onToggleFavorite?: (game: Game) => void;
  compact?: boolean;
}

export function GameCard({
  game,
  isFavorited = false,
  onToggleFavorite,
  compact = false,
}: GameCardProps) {
  const theme = getCategoryTheme(game.category);

  const cardVars = {
    '--card-border': theme.borderTint,
    '--card-border-hover': theme.hoverBorder,
    '--card-shadow-hover': theme.hoverShadow,
    '--card-accent': theme.readableText,
  } as CSSProperties;

  return (
    <article
      style={cardVars}
      className={`group relative flex flex-col overflow-hidden rounded-xl border [border-color:var(--card-border)] bg-[#0c1323]/95 transition-all duration-200 hover:-translate-y-0.5 hover:[border-color:var(--card-border-hover)] hover:[box-shadow:var(--card-shadow-hover)] ${
        compact ? 'w-[225px] shrink-0 sm:w-[245px]' : 'w-full'
      }`}
    >
      {/* Category-colored top hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full opacity-80 transition-opacity duration-200 group-hover:opacity-100"
        style={{ background: theme.topAccentGradient }}
      />

      <Link
        to={`/game/${game.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#070b15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <GameArtwork
          src={game.thumbnailUrl}
          title={game.title}
          category={game.category}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-200 group-hover:opacity-95"
          style={{ background: theme.cardScrim }}
        />
        <span
          className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-lg shadow-lg transition-all duration-200 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0"
          style={{
            background: theme.buttonGradient,
            color: theme.buttonText,
          }}
        >
          <Play className="h-4 w-4 fill-current" />
        </span>
      </Link>

      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(game);
          }}
          aria-label={isFavorited ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`}
          className={`absolute right-2.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
            isFavorited
              ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-200'
              : 'border-slate-700/80 bg-[#060913]/80 text-slate-200 hover:border-slate-400 hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
        </button>
      )}

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <Link
            to={`/game/${game.slug}`}
            className="block font-display text-sm font-semibold text-white transition-colors group-hover:[color:var(--card-accent)] line-clamp-1 sm:text-[15px]"
          >
            {game.title}
          </Link>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
            <span
              className="inline-flex items-center gap-1.5 truncate font-medium"
              style={{ color: theme.readableText }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: theme.primary }}
              />
              <span className="truncate">{game.categoryName}</span>
            </span>
            <span className="tabular-nums whitespace-nowrap text-slate-300/90">
              {(game.playCount || 0).toLocaleString()} plays
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
