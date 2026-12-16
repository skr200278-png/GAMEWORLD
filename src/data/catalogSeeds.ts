import type { Category, Game, SiteSettings } from '../types';

export const LEGACY_DEMO_GAME_IDS = [
  'apex-drift-circuit',
  'void-vanguard',
  'chrono-labyrinth',
  'apex-striker',
  'skyward-odyssey',
  'crown-gambit',
  'prism-breaker',
  'cobalt-21',
  'pulse-reflex',
  'bastion-grid',
] as const;

const LEGACY_DEMO_ID_SET = new Set<string>(LEGACY_DEMO_GAME_IDS);

export function isLegacyDemoGame(
  game: Pick<Game, 'id' | 'slug' | 'provider' | 'gameUrl'>
): boolean {
  const id = (game.id || '').trim().toLowerCase();
  const slug = (game.slug || '').trim().toLowerCase();
  const url = (game.gameUrl || '').trim().toLowerCase();

  // Any game using a real external HTTPS URL is never a local demo bundle
  if (url.startsWith('https://')) {
    return false;
  }

  return (
    url.startsWith('/play/') ||
    LEGACY_DEMO_ID_SET.has(id) ||
    LEGACY_DEMO_ID_SET.has(slug)
  );
}

export const DEFAULT_CATEGORIES: Omit<Category, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'action',
    name: 'Action',
    slug: 'action',
    description: 'High-tempo combat, dodge reflexes, and fast-paced arcade challenges.',
    iconName: 'Flame',
    displayOrder: 1,
  },
  {
    id: 'adventure',
    name: 'Adventure',
    slug: 'adventure',
    description: 'Explore distant realms, navigate hazards, and uncover hidden quests.',
    iconName: 'Compass',
    displayOrder: 2,
  },
  {
    id: 'racing',
    name: 'Racing',
    slug: 'racing',
    description: 'Precision drifting, circuit speed trials, and highway overtakes.',
    iconName: 'Gauge',
    displayOrder: 3,
  },
  {
    id: 'sports',
    name: 'Sports',
    slug: 'sports',
    description: 'Competitive stadium matches, penalty shootouts, and athletic duels.',
    iconName: 'Trophy',
    displayOrder: 4,
  },
  {
    id: 'puzzle',
    name: 'Puzzle',
    slug: 'puzzle',
    description: 'Spatial reasoning, tile alignment, and deliberate logic trials.',
    iconName: 'Puzzle',
    displayOrder: 5,
  },
  {
    id: 'arcade',
    name: 'Arcade',
    slug: 'arcade',
    description: 'Classic brick-breakers, endless chasers, and pure score-chasing action.',
    iconName: 'Gamepad2',
    displayOrder: 6,
  },
  {
    id: 'shooting',
    name: 'Shooting',
    slug: 'shooting',
    description: 'Tactical aim, starfighter dogfights, and wave-based defense.',
    iconName: 'Crosshair',
    displayOrder: 7,
  },
  {
    id: 'strategy',
    name: 'Strategy',
    slug: 'strategy',
    description: 'Resource allocation, grid control, and turn-based tactical supremacy.',
    iconName: 'Shield',
    displayOrder: 8,
  },
  {
    id: 'multiplayer',
    name: 'Multiplayer',
    slug: 'multiplayer',
    description: 'Authorized head-to-head and cooperative online browser arenas.',
    iconName: 'Users',
    displayOrder: 9,
  },
  {
    id: 'simulation',
    name: 'Simulation',
    slug: 'simulation',
    description: 'System builders, physics sandboxes, and management experiences.',
    iconName: 'Cpu',
    displayOrder: 10,
  },
  {
    id: 'kids',
    name: 'Kids',
    slug: 'kids',
    description: 'Family-friendly puzzles, creative play, and gentle skill games.',
    iconName: 'Sparkles',
    displayOrder: 11,
  },
  {
    id: 'casual',
    name: 'Casual',
    slug: 'casual',
    description: 'Pick-up-and-play sessions designed for quick browser breaks.',
    iconName: 'Coffee',
    displayOrder: 12,
  },
  {
    id: 'card-games',
    name: 'Card Games',
    slug: 'card-games',
    description: 'Classic tabletop card strategy, 21 challenges, and deck duels.',
    iconName: 'Spade',
    displayOrder: 13,
  },
  {
    id: 'board-games',
    name: 'Board Games',
    slug: 'board-games',
    description: 'Digital tabletop classics including tactical chess and grid battles.',
    iconName: 'Grid',
    displayOrder: 14,
  },
  {
    id: 'skill-games',
    name: 'Skill Games',
    slug: 'skill-games',
    description: 'Precision timing, reaction speed, and hand-eye mastery.',
    iconName: 'Zap',
    displayOrder: 15,
  },
];

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettings, 'updatedAt'> = {
  siteName: 'GAMEWORLD',
  tagline: 'Play More. Explore More.',
  logoUrl: '',
  seoTitle: 'GAMEWORLD – Play More. Explore More.',
  seoDescription:
    'Play instant HTML5 games across action, racing, puzzle, sports, and strategy categories on GAMEWORLD.',
  contactEmail: 'support@gameworld.example',
  socialLinks: {
    twitter: '',
    discord: '',
    youtube: '',
    github: '',
  },
  adsEnabled: false,
  adConfig: {
    provider: 'adsterra',
    homeBanner: {
      enabled: true,
      label: 'Sponsored Banner',
      adUrl: '',
      scriptUrl: 'https://bauval.org/14/74952d1ed977fa3035dbb957459db7eb',
      width: 300,
      height: 250,
    },
    betweenSections: {
      enabled: true,
      label: 'Sponsored Placement',
      adUrl: '',
      scriptUrl: 'https://bauval.org/21/856df2eb6908747753a717130d509de4',
      width: 320,
      height: 50,
    },
    gamePageBanner: {
      enabled: true,
      label: 'Game Partner Placement',
      adUrl: '',
      scriptUrl: 'https://bauval.org/14/74952d1ed977fa3035dbb957459db7eb',
      width: 300,
      height: 250,
    },
    footerBanner: {
      enabled: true,
      label: 'Footer Banner',
      adUrl: '',
      scriptUrl: 'https://bauval.org/22/cad7e870e7207bc6d1e882cabbf70153',
      width: 320,
      height: 50,
    },
    smartlink: {
      enabled: true,
      label: 'Featured Partner Offer',
      url: 'https://bauval.org/21/856df2eb6908747753a717130d509de4',
    },
  },
};
