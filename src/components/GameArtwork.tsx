import { useEffect, useId, useState } from 'react';
import {
  Compass,
  Coffee,
  Cpu,
  Crosshair,
  Flame,
  Gamepad2,
  Gauge,
  Grid,
  Puzzle,
  Shield,
  Spade,
  Sparkles,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { getCategoryTheme, type CategoryMotif, type CategoryTheme } from '../lib/categoryThemes';

interface GameArtworkProps {
  src?: string;
  title: string;
  category: string;
  className?: string;
  priority?: boolean;
}

function MotifGlyph({ category, className }: { category: string; className?: string }) {
  switch (category.trim().toLowerCase()) {
    case 'action':
      return <Flame className={className} />;
    case 'adventure':
      return <Compass className={className} />;
    case 'racing':
      return <Gauge className={className} />;
    case 'sports':
      return <Trophy className={className} />;
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'shooting':
      return <Crosshair className={className} />;
    case 'strategy':
      return <Shield className={className} />;
    case 'multiplayer':
      return <Users className={className} />;
    case 'simulation':
      return <Cpu className={className} />;
    case 'kids':
      return <Sparkles className={className} />;
    case 'casual':
      return <Coffee className={className} />;
    case 'card-games':
      return <Spade className={className} />;
    case 'board-games':
      return <Grid className={className} />;
    case 'skill-games':
      return <Zap className={className} />;
    case 'arcade':
    default:
      return <Gamepad2 className={className} />;
  }
}

function MotifBackdrop({
  motif,
  theme,
  uid,
}: {
  motif: CategoryMotif;
  theme: CategoryTheme;
  uid: string;
}) {
  switch (motif) {
    case 'speed':
      return (
        <>
          <path d="M-30 270 L180 30 L240 30 L30 270 Z" fill={theme.primary} fillOpacity="0.16" />
          <path d="M120 290 L310 10 L355 10 L165 290 Z" fill={theme.tertiary} fillOpacity="0.14" />
          <path d="M250 300 L420 60" stroke={theme.secondary} strokeWidth="6" strokeOpacity="0.35" />
          <circle cx="330" cy="70" r="95" fill={theme.primary} fillOpacity="0.16" />
        </>
      );
    case 'combat':
      return (
        <>
          <polygon points="0,300 170,120 280,300" fill={theme.primary} fillOpacity="0.16" />
          <polygon points="210,0 400,0 320,210" fill={theme.secondary} fillOpacity="0.14" />
          <path d="M40 240 L360 55" stroke={theme.tertiary} strokeWidth="2.5" strokeOpacity="0.35" />
          <circle cx="95" cy="70" r="80" fill={theme.tertiary} fillOpacity="0.15" />
        </>
      );
    case 'compass':
      return (
        <>
          <circle cx="200" cy="150" r="105" fill="none" stroke={theme.primary} strokeWidth="1.5" strokeOpacity="0.28" strokeDasharray="6 6" />
          <circle cx="200" cy="150" r="68" fill="none" stroke={theme.secondary} strokeWidth="1.5" strokeOpacity="0.3" />
          <polygon points="200,30 218,150 200,270 182,150" fill={theme.primary} fillOpacity="0.12" />
          <circle cx="320" cy="65" r="75" fill={theme.secondary} fillOpacity="0.16" />
        </>
      );
    case 'prism':
      return (
        <>
          <polygon points="40,40 160,20 110,140" fill={theme.primary} fillOpacity="0.22" />
          <polygon points="240,35 370,70 290,190" fill={theme.secondary} fillOpacity="0.18" />
          <polygon points="80,250 210,170 260,285" fill={theme.tertiary} fillOpacity="0.18" />
          <line x1="0" y1="220" x2="400" y2="90" stroke={theme.secondary} strokeWidth="2" strokeOpacity="0.32" />
        </>
      );
    case 'cards':
      return (
        <>
          <rect x="55" y="42" width="110" height="155" rx="14" transform="rotate(-10 110 120)" fill={theme.primary} fillOpacity="0.14" stroke={theme.primary} strokeOpacity="0.35" />
          <rect x="235" y="62" width="110" height="155" rx="14" transform="rotate(12 290 140)" fill={theme.secondary} fillOpacity="0.14" stroke={theme.secondary} strokeOpacity="0.35" />
          <circle cx="320" cy="55" r="70" fill={theme.tertiary} fillOpacity="0.12" />
        </>
      );
    case 'rings':
      return (
        <>
          <circle cx="200" cy="150" r="115" fill="none" stroke={theme.primary} strokeWidth="1.8" strokeOpacity="0.25" />
          <circle cx="200" cy="150" r="82" fill="none" stroke={theme.secondary} strokeWidth="2" strokeOpacity="0.28" />
          <circle cx="200" cy="150" r="46" fill={theme.primary} fillOpacity="0.12" stroke={theme.tertiary} strokeWidth="1.5" strokeOpacity="0.32" />
        </>
      );
    case 'playful':
      return (
        <>
          <circle cx="70" cy="65" r="48" fill={theme.primary} fillOpacity="0.24" />
          <circle cx="330" cy="70" r="56" fill={theme.secondary} fillOpacity="0.22" />
          <circle cx="305" cy="240" r="64" fill={theme.tertiary} fillOpacity="0.18" />
          <rect x="55" y="195" width="60" height="60" rx="16" transform="rotate(18 85 225)" fill="#34D399" fillOpacity="0.2" />
        </>
      );
    case 'arena':
      return (
        <>
          <rect x="28" y="28" width="344" height="244" rx="16" fill="none" stroke={theme.primary} strokeWidth="1.5" strokeOpacity="0.25" />
          <line x1="200" y1="28" x2="200" y2="272" stroke={theme.secondary} strokeWidth="1.5" strokeOpacity="0.25" />
          <circle cx="200" cy="150" r="52" fill="none" stroke={theme.primary} strokeWidth="1.5" strokeOpacity="0.3" />
          <circle cx="80" cy="60" r="75" fill={theme.secondary} fillOpacity="0.15" />
        </>
      );
    case 'bastion':
    case 'crown':
    case 'grid':
    default:
      return (
        <>
          <defs>
            <pattern id={`motif-grid-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke={theme.primary} strokeWidth="0.9" strokeOpacity="0.28" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#motif-grid-${uid})`} />
          <circle cx="315" cy="65" r="95" fill={theme.primary} fillOpacity="0.18" />
          <circle cx="85" cy="240" r="85" fill={theme.secondary} fillOpacity="0.14" />
        </>
      );
  }
}

export function GameArtwork({
  src,
  title,
  category,
  className = 'h-full w-full object-cover',
  priority = false,
}: GameArtworkProps) {
  const [failed, setFailed] = useState(false);
  const uid = useId();

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${title} – ${category} game cover`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const theme = getCategoryTheme(category);

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-4 text-center select-none"
      style={{
        background: `radial-gradient(circle at 20% 15%, ${theme.primary}38, transparent 58%), radial-gradient(circle at 82% 85%, ${theme.secondary}30, transparent 60%), linear-gradient(145deg, #0b1224 0%, #070b16 100%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1"
        style={{ background: theme.topAccentGradient }}
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
      >
        <MotifBackdrop motif={theme.motif} theme={theme} uid={uid} />
      </svg>

      <div
        className="relative z-10 flex h-13 w-13 items-center justify-center rounded-2xl border shadow-lg backdrop-blur-sm"
        style={{
          backgroundColor: theme.badgeBg,
          borderColor: theme.badgeBorder,
          color: theme.readableText,
          boxShadow: `0 8px 24px -8px ${theme.primary}66`,
        }}
      >
        <MotifGlyph category={category} className="h-6 w-6" />
      </div>

      <span className="relative z-10 mt-3 line-clamp-1 max-w-[90%] font-display text-sm font-bold tracking-tight text-white drop-shadow">
        {title}
      </span>
      <span
        className="relative z-10 mt-0.5 text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: theme.readableText }}
      >
        {category.replace('-', ' ')}
      </span>
    </div>
  );
}
