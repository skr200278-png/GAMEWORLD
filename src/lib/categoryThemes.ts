export type CategoryMotif =
  | 'speed'
  | 'combat'
  | 'compass'
  | 'grid'
  | 'arena'
  | 'prism'
  | 'crosshair'
  | 'bastion'
  | 'network'
  | 'circuit'
  | 'playful'
  | 'wave'
  | 'cards'
  | 'crown'
  | 'rings';

export interface CategoryTheme {
  slug: string;
  primary: string;
  secondary: string;
  tertiary: string;
  readableText: string;
  secondaryText: string;
  badgeBg: string;
  badgeBorder: string;
  borderTint: string;
  hoverBorder: string;
  hoverShadow: string;
  topAccentGradient: string;
  buttonGradient: string;
  buttonText: string;
  ambientGlow: string;
  cardScrim: string;
  motif: CategoryMotif;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  racing: {
    slug: 'racing',
    primary: '#F97316',
    secondary: '#EF4444',
    tertiary: '#38BDF8',
    readableText: '#FDBA74',
    secondaryText: '#FCA5A5',
    badgeBg: 'rgba(249, 115, 22, 0.18)',
    badgeBorder: 'rgba(249, 115, 22, 0.45)',
    borderTint: 'rgba(249, 115, 22, 0.35)',
    hoverBorder: 'rgba(249, 115, 22, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(249, 115, 22, 0.55), 0 0 28px -8px rgba(239, 68, 68, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #F97316 0%, #EF4444 60%, #38BDF8 100%)',
    buttonGradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #DC2626 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 18% 12%, rgba(249, 115, 22, 0.32), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(239, 68, 68, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(30, 10, 10, 0.45) 55%, rgba(10, 6, 12, 0.95) 100%)',
    motif: 'speed',
  },
  shooting: {
    slug: 'shooting',
    primary: '#A855F7',
    secondary: '#38BDF8',
    tertiary: '#EC4899',
    readableText: '#D8B4FE',
    secondaryText: '#7DD3FC',
    badgeBg: 'rgba(168, 85, 247, 0.18)',
    badgeBorder: 'rgba(168, 85, 247, 0.45)',
    borderTint: 'rgba(168, 85, 247, 0.35)',
    hoverBorder: 'rgba(168, 85, 247, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(168, 85, 247, 0.55), 0 0 28px -8px rgba(56, 189, 248, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #A855F7 0%, #6366F1 50%, #38BDF8 100%)',
    buttonGradient: 'linear-gradient(135deg, #9333EA 0%, #7C3AED 50%, #0284C7 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(168, 85, 247, 0.32), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(56, 189, 248, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(22, 10, 32, 0.45) 55%, rgba(10, 6, 18, 0.95) 100%)',
    motif: 'crosshair',
  },
  adventure: {
    slug: 'adventure',
    primary: '#10B981',
    secondary: '#FBBF24',
    tertiary: '#34D399',
    readableText: '#6EE7B7',
    secondaryText: '#FDE68A',
    badgeBg: 'rgba(16, 185, 129, 0.18)',
    badgeBorder: 'rgba(16, 185, 129, 0.45)',
    borderTint: 'rgba(16, 185, 129, 0.35)',
    hoverBorder: 'rgba(16, 185, 129, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(16, 185, 129, 0.55), 0 0 28px -8px rgba(251, 191, 36, 0.4)',
    topAccentGradient: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #FBBF24 100%)',
    buttonGradient: 'linear-gradient(135deg, #059669 0%, #10B981 50%, #D97706 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(16, 185, 129, 0.32), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(251, 191, 36, 0.25), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(8, 24, 18, 0.45) 55%, rgba(6, 14, 12, 0.95) 100%)',
    motif: 'compass',
  },
  puzzle: {
    slug: 'puzzle',
    primary: '#22D3EE',
    secondary: '#F472B6',
    tertiary: '#818CF8',
    readableText: '#67E8F9',
    secondaryText: '#F9A8D4',
    badgeBg: 'rgba(34, 211, 238, 0.18)',
    badgeBorder: 'rgba(34, 211, 238, 0.45)',
    borderTint: 'rgba(34, 211, 238, 0.35)',
    hoverBorder: 'rgba(34, 211, 238, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(34, 211, 238, 0.5), 0 0 28px -8px rgba(244, 114, 182, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #22D3EE 0%, #818CF8 50%, #F472B6 100%)',
    buttonGradient: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 50%, #DB2777 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(34, 211, 238, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(244, 114, 182, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(8, 20, 32, 0.45) 55%, rgba(6, 12, 22, 0.95) 100%)',
    motif: 'grid',
  },
  sports: {
    slug: 'sports',
    primary: '#22C55E',
    secondary: '#3B82F6',
    tertiary: '#14B8A6',
    readableText: '#86EFAC',
    secondaryText: '#93C5FD',
    badgeBg: 'rgba(34, 197, 94, 0.18)',
    badgeBorder: 'rgba(34, 197, 94, 0.45)',
    borderTint: 'rgba(34, 197, 94, 0.35)',
    hoverBorder: 'rgba(34, 197, 94, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(34, 197, 94, 0.5), 0 0 28px -8px rgba(59, 130, 246, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #22C55E 0%, #14B8A6 50%, #3B82F6 100%)',
    buttonGradient: 'linear-gradient(135deg, #16A34A 0%, #0D9488 50%, #2563EB 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(34, 197, 94, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(59, 130, 246, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(10, 26, 18, 0.45) 55%, rgba(6, 16, 14, 0.95) 100%)',
    motif: 'arena',
  },
  arcade: {
    slug: 'arcade',
    primary: '#EC4899',
    secondary: '#FACC15',
    tertiary: '#F43F5E',
    readableText: '#F472B6',
    secondaryText: '#FDE047',
    badgeBg: 'rgba(236, 72, 153, 0.18)',
    badgeBorder: 'rgba(250, 204, 21, 0.45)',
    borderTint: 'rgba(236, 72, 153, 0.35)',
    hoverBorder: 'rgba(250, 204, 21, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(236, 72, 153, 0.55), 0 0 28px -8px rgba(250, 204, 21, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #EC4899 0%, #F43F5E 50%, #FACC15 100%)',
    buttonGradient: 'linear-gradient(135deg, #DB2777 0%, #E11D48 50%, #CA8A04 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(236, 72, 153, 0.32), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(250, 204, 21, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(32, 10, 24, 0.45) 55%, rgba(18, 6, 16, 0.95) 100%)',
    motif: 'prism',
  },
  strategy: {
    slug: 'strategy',
    primary: '#F59E0B',
    secondary: '#9333EA',
    tertiary: '#FCD34D',
    readableText: '#FCD34D',
    secondaryText: '#D8B4FE',
    badgeBg: 'rgba(245, 158, 11, 0.18)',
    badgeBorder: 'rgba(245, 158, 11, 0.45)',
    borderTint: 'rgba(245, 158, 11, 0.35)',
    hoverBorder: 'rgba(245, 158, 11, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(245, 158, 11, 0.5), 0 0 28px -8px rgba(147, 51, 234, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #F59E0B 0%, #D97706 50%, #9333EA 100%)',
    buttonGradient: 'linear-gradient(135deg, #D97706 0%, #B45309 50%, #7E22CE 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(245, 158, 11, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(147, 51, 234, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(28, 14, 32, 0.45) 55%, rgba(14, 8, 20, 0.95) 100%)',
    motif: 'bastion',
  },
  casual: {
    slug: 'casual',
    primary: '#FB923C',
    secondary: '#2DD4BF',
    tertiary: '#38BDF8',
    readableText: '#FDBA74',
    secondaryText: '#5EEAD4',
    badgeBg: 'rgba(251, 146, 60, 0.18)',
    badgeBorder: 'rgba(251, 146, 60, 0.45)',
    borderTint: 'rgba(251, 146, 60, 0.35)',
    hoverBorder: 'rgba(45, 212, 191, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(251, 146, 60, 0.48), 0 0 28px -8px rgba(45, 212, 191, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #FB923C 0%, #F43F5E 50%, #2DD4BF 100%)',
    buttonGradient: 'linear-gradient(135deg, #EA580C 0%, #E11D48 50%, #0D9488 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(251, 146, 60, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(45, 212, 191, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(30, 16, 16, 0.45) 55%, rgba(12, 12, 18, 0.95) 100%)',
    motif: 'wave',
  },
  action: {
    slug: 'action',
    primary: '#8B5CF6',
    secondary: '#EF4444',
    tertiary: '#3B82F6',
    readableText: '#C4B5FD',
    secondaryText: '#FCA5A5',
    badgeBg: 'rgba(139, 92, 246, 0.18)',
    badgeBorder: 'rgba(139, 92, 246, 0.45)',
    borderTint: 'rgba(139, 92, 246, 0.35)',
    hoverBorder: 'rgba(139, 92, 246, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(139, 92, 246, 0.5), 0 0 28px -8px rgba(239, 68, 68, 0.4)',
    topAccentGradient: 'linear-gradient(90deg, #8B5CF6 0%, #EF4444 50%, #3B82F6 100%)',
    buttonGradient: 'linear-gradient(135deg, #7C3AED 0%, #DC2626 50%, #2563EB 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(139, 92, 246, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(239, 68, 68, 0.25), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(24, 10, 26, 0.45) 55%, rgba(10, 6, 18, 0.95) 100%)',
    motif: 'combat',
  },
  multiplayer: {
    slug: 'multiplayer',
    primary: '#06B6D4',
    secondary: '#6366F1',
    tertiary: '#10B981',
    readableText: '#67E8F9',
    secondaryText: '#A5B4FC',
    badgeBg: 'rgba(6, 182, 212, 0.18)',
    badgeBorder: 'rgba(6, 182, 212, 0.45)',
    borderTint: 'rgba(6, 182, 212, 0.35)',
    hoverBorder: 'rgba(6, 182, 212, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(6, 182, 212, 0.5), 0 0 28px -8px rgba(99, 102, 241, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #06B6D4 0%, #6366F1 50%, #10B981 100%)',
    buttonGradient: 'linear-gradient(135deg, #0891B2 0%, #4F46E5 50%, #059669 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(6, 182, 212, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(99, 102, 241, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(8, 20, 32, 0.45) 55%, rgba(6, 12, 22, 0.95) 100%)',
    motif: 'network',
  },
  simulation: {
    slug: 'simulation',
    primary: '#38BDF8',
    secondary: '#10B981',
    tertiary: '#818CF8',
    readableText: '#7DD3FC',
    secondaryText: '#6EE7B7',
    badgeBg: 'rgba(56, 189, 248, 0.18)',
    badgeBorder: 'rgba(56, 189, 248, 0.45)',
    borderTint: 'rgba(56, 189, 248, 0.35)',
    hoverBorder: 'rgba(56, 189, 248, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(56, 189, 248, 0.5), 0 0 28px -8px rgba(16, 185, 129, 0.4)',
    topAccentGradient: 'linear-gradient(90deg, #38BDF8 0%, #818CF8 50%, #10B981 100%)',
    buttonGradient: 'linear-gradient(135deg, #0284C7 0%, #4F46E5 50%, #059669 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(56, 189, 248, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(16, 185, 129, 0.25), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(8, 22, 28, 0.45) 55%, rgba(6, 14, 20, 0.95) 100%)',
    motif: 'circuit',
  },
  kids: {
    slug: 'kids',
    primary: '#FB7185',
    secondary: '#38BDF8',
    tertiary: '#FBBF24',
    readableText: '#FDA4AF',
    secondaryText: '#FDE68A',
    badgeBg: 'rgba(251, 113, 133, 0.18)',
    badgeBorder: 'rgba(251, 191, 36, 0.45)',
    borderTint: 'rgba(251, 113, 133, 0.35)',
    hoverBorder: 'rgba(251, 191, 36, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(251, 113, 133, 0.5), 0 0 28px -8px rgba(251, 191, 36, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #FB7185 0%, #FBBF24 50%, #38BDF8 100%)',
    buttonGradient: 'linear-gradient(135deg, #E11D48 0%, #D97706 50%, #0284C7 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(251, 113, 133, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(251, 191, 36, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(28, 14, 20, 0.45) 55%, rgba(14, 8, 16, 0.95) 100%)',
    motif: 'playful',
  },
  'card-games': {
    slug: 'card-games',
    primary: '#3B82F6',
    secondary: '#10B981',
    tertiary: '#EC4899',
    readableText: '#93C5FD',
    secondaryText: '#6EE7B7',
    badgeBg: 'rgba(59, 130, 246, 0.18)',
    badgeBorder: 'rgba(16, 185, 129, 0.45)',
    borderTint: 'rgba(59, 130, 246, 0.35)',
    hoverBorder: 'rgba(16, 185, 129, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(59, 130, 246, 0.5), 0 0 28px -8px rgba(16, 185, 129, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #3B82F6 0%, #10B981 50%, #EC4899 100%)',
    buttonGradient: 'linear-gradient(135deg, #2563EB 0%, #059669 50%, #DB2777 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(59, 130, 246, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(16, 185, 129, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(10, 22, 32, 0.45) 55%, rgba(6, 14, 22, 0.95) 100%)',
    motif: 'cards',
  },
  'board-games': {
    slug: 'board-games',
    primary: '#FBBF24',
    secondary: '#8B5CF6',
    tertiary: '#10B981',
    readableText: '#FDE68A',
    secondaryText: '#C4B5FD',
    badgeBg: 'rgba(251, 191, 36, 0.18)',
    badgeBorder: 'rgba(251, 191, 36, 0.45)',
    borderTint: 'rgba(251, 191, 36, 0.35)',
    hoverBorder: 'rgba(139, 92, 246, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(251, 191, 36, 0.45), 0 0 28px -8px rgba(139, 92, 246, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #FBBF24 0%, #10B981 50%, #8B5CF6 100%)',
    buttonGradient: 'linear-gradient(135deg, #D97706 0%, #059669 50%, #7C3AED 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(251, 191, 36, 0.28), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(139, 92, 246, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(26, 18, 10, 0.45) 55%, rgba(16, 10, 18, 0.95) 100%)',
    motif: 'crown',
  },
  'skill-games': {
    slug: 'skill-games',
    primary: '#06B6D4',
    secondary: '#84CC16',
    tertiary: '#F43F5E',
    readableText: '#67E8F9',
    secondaryText: '#BEF264',
    badgeBg: 'rgba(6, 182, 212, 0.18)',
    badgeBorder: 'rgba(132, 204, 22, 0.45)',
    borderTint: 'rgba(6, 182, 212, 0.35)',
    hoverBorder: 'rgba(132, 204, 22, 0.85)',
    hoverShadow: '0 16px 40px -12px rgba(6, 182, 212, 0.5), 0 0 28px -8px rgba(132, 204, 22, 0.45)',
    topAccentGradient: 'linear-gradient(90deg, #06B6D4 0%, #84CC16 50%, #F43F5E 100%)',
    buttonGradient: 'linear-gradient(135deg, #0891B2 0%, #65A30D 50%, #E11D48 100%)',
    buttonText: '#FFFFFF',
    ambientGlow:
      'radial-gradient(ellipse 75% 55% at 20% 12%, rgba(6, 182, 212, 0.3), transparent 65%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(132, 204, 22, 0.28), transparent 65%)',
    cardScrim:
      'linear-gradient(180deg, rgba(6, 9, 19, 0.05) 0%, rgba(8, 24, 28, 0.45) 55%, rgba(6, 14, 18, 0.95) 100%)',
    motif: 'rings',
  },
};

const DEFAULT_THEME: CategoryTheme = CATEGORY_THEMES.action;

export function getCategoryTheme(categorySlug?: string): CategoryTheme {
  if (!categorySlug) return DEFAULT_THEME;
  const normalized = categorySlug.trim().toLowerCase();
  return CATEGORY_THEMES[normalized] || DEFAULT_THEME;
}

export interface GameAtmosphere {
  theme: CategoryTheme;
  stageBackdrop: string;
  stageBorder: string;
  stageGlow: string;
  overlayGradient: string;
  subtitleAccent: string;
}

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getGameAtmosphere(categorySlug?: string, gameSlug?: string): GameAtmosphere {
  const theme = getCategoryTheme(categorySlug);
  const hash = hashSlug(gameSlug || categorySlug || 'gameworld');
  const posX = 15 + (hash % 35);
  const posY = 60 + ((hash >> 3) % 30);

  const stageBackdrop = `radial-gradient(ellipse 75% 60% at ${posX}% 15%, ${theme.primary}45, transparent 65%), radial-gradient(ellipse 65% 55% at ${posY}% 25%, ${theme.secondary}38, transparent 65%), radial-gradient(ellipse 55% 50% at 50% 5%, ${theme.tertiary}30, transparent 70%)`;

  const overlayGradient = `linear-gradient(155deg, ${theme.primary}35 0%, rgba(12, 10, 34, 0.75) 50%, rgba(6, 9, 19, 0.96) 100%)`;

  return {
    theme,
    stageBackdrop,
    stageBorder: theme.borderTint,
    stageGlow: theme.hoverShadow,
    overlayGradient,
    subtitleAccent: theme.readableText,
  };
}
