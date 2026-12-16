import type { Category, Game, ImportRowResult } from '../types';

export const BLUEPRINT_LIMITS = {
  ID_MAX: 80,
  SLUG_MAX: 100,
  TITLE_MIN: 2,
  TITLE_MAX: 100,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 1200,
  INSTRUCTIONS_MAX: 1500,
  URL_MAX: 500,
  PROVIDER_MIN: 2,
  PROVIDER_MAX: 100,
  CATEGORY_NAME_MIN: 2,
  CATEGORY_NAME_MAX: 60,
  CATEGORY_DESC_MAX: 300,
  DISPLAY_NAME_MAX: 80,
  TAG_MAX_COUNT: 8,
  TAG_MAX_LEN: 32,
};

export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.SLUG_MAX);
}

export function isSafeAssetOrHttpsUrl(url: string): boolean {
  if (!url) return true;
  if (url.length > BLUEPRINT_LIMITS.URL_MAX) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeGameSourceUrl(url: string): boolean {
  if (!url) return true;
  if (url.length > BLUEPRINT_LIMITS.URL_MAX) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeExternalHttpsUrl(url: string): boolean {
  if (!url || url.length > BLUEPRINT_LIMITS.URL_MAX) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function truncateText(text: string, maxLen: number): string {
  const cleaned = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (cleaned.length <= maxLen) return cleaned;
  const slice = cleaned.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.65 ? slice.slice(0, lastSpace) : slice).trim()}…`;
}

// Ordered specificity rules so specific genres win over generic tags like "arcade", "3d", "mobile"
const PLAYGAMA_GENRE_RULES: { categorySlug: string; keywords: string[] }[] = [
  {
    categorySlug: 'racing',
    keywords: [
      'racing',
      'drifting',
      'car',
      'driving',
      'bike',
      'motorbike',
      'dirt-bike',
      'monster-truck',
      'truck',
      'bus',
      'taxi',
      'parking',
      'bicycle',
      'boat',
      'airplane',
      'train',
      'tractor',
      'formula',
      'rally',
      'speed',
    ],
  },
  {
    categorySlug: 'shooting',
    keywords: [
      'shooting',
      'first-person-shooter',
      'fps',
      'sniper',
      'gun',
      'archery',
      'tanks',
      'tank',
      'hunting',
      'bubble-shooter',
      'weapon',
      'combat-shooter',
    ],
  },
  {
    categorySlug: 'sports',
    keywords: [
      'sports',
      'soccer',
      'basketball',
      'baseball',
      'american-football',
      'tennis',
      'golf',
      'mini-golf',
      'bowling',
      'boxing',
      'wrestling',
      'cricket',
      'hockey',
      'pool',
      'world-cup',
      'penalty',
      'skateboarding',
      'fishing',
      'ball',
      'athletic',
      'volleyball',
      'badminton',
    ],
  },
  {
    categorySlug: 'card-games',
    keywords: ['cards', 'solitaire', 'blackjack', 'poker', 'uno', 'baccarat'],
  },
  {
    categorySlug: 'board-games',
    keywords: [
      'board',
      'chess',
      'checkers',
      'backgammon',
      'mahjong',
      'battleship',
      'scrabble',
      'dominoes',
      'ludo',
      'dice',
    ],
  },
  {
    categorySlug: 'puzzle',
    keywords: [
      'puzzle',
      'logic',
      'brain',
      'match-3',
      'matching',
      'merge',
      'sudoku',
      'maze',
      'words',
      'number',
      'math',
      'hidden-object',
      'unblock-puzzles',
      'blocks',
      'quiz',
      'trivia',
      'rubik',
      'physics-puzzle',
    ],
  },
  {
    categorySlug: 'strategy',
    keywords: [
      'strategy',
      'tower-defense',
      'war',
      'army',
      'tycoon',
      'management',
      'tactics',
      'defense',
      'empire',
      'kingdom',
    ],
  },
  {
    categorySlug: 'multiplayer',
    keywords: ['multiplayer', 'io', 'two-player', '1v1', 'pvp', 'battle-royale', 'coop', 'online'],
  },
  {
    categorySlug: 'simulation',
    keywords: [
      'simulation',
      'cooking',
      'farm',
      'hospital',
      'doctor',
      'surgery',
      'shopping',
      'restaurant',
      'cake',
      'ice-cream',
      'construction',
      'firefighter',
      'police',
      'pizza',
      'simulator',
      'pet',
      'salon',
    ],
  },
  {
    categorySlug: 'kids',
    keywords: [
      'kids',
      'educational',
      'dress-up',
      'princess',
      'princess-dress-up',
      'make-up',
      'make-over',
      'hair',
      'fashion',
      'decoration',
      'drawing',
      'color',
      'animals',
      'cats',
      'dog',
      'horse',
      'dinosaur',
      'penguin',
      'monkey',
      'pop-it',
      'baby',
      'toddler',
      'girls',
      'boys',
    ],
  },
  {
    categorySlug: 'adventure',
    keywords: [
      'adventure',
      'escape',
      'rpg',
      'story',
      'pirates',
      'minecraft',
      'horror',
      'scary',
      'ghost',
      'point-and-click',
      'obby',
      'parkour',
      'quest',
      'dungeon',
      'explore',
    ],
  },
  {
    categorySlug: 'action',
    keywords: [
      'action',
      'fighting',
      'ninja',
      'zombie',
      'monster',
      'stickman',
      'survival',
      'pve',
      'ragdoll',
      'gta',
      'robot',
      'brawler',
      'combat',
      'hero',
    ],
  },
  {
    categorySlug: 'skill-games',
    keywords: [
      'skill',
      'runner',
      'running',
      'platform',
      'flappy-bird',
      'snake',
      'typing',
      'difficult',
      'reflex',
      'timing',
      'precision',
    ],
  },
  {
    categorySlug: 'casual',
    keywords: [
      'casual',
      'idle',
      'clicker',
      'cozy',
      'easy',
      'mini',
      'fidget-spinner',
      'watermelon',
      'slime',
      'love',
      'christmas',
      'halloween',
      'easter',
      'music',
      'funny',
      'relaxing',
    ],
  },
  {
    categorySlug: 'arcade',
    keywords: ['arcade', 'retro', 'classic', 'flash', '3d', 'physics', 'arcade-style'],
  },
];

export function mapPlaygamaGenresToCategory(
  genres: string[],
  categories: Category[]
): Category {
  const normalized = genres.map((g) => g.trim().toLowerCase()).filter(Boolean);
  const availableBySlug = new Map(categories.map((c) => [c.slug, c]));

  for (const rule of PLAYGAMA_GENRE_RULES) {
    if (
      availableBySlug.has(rule.categorySlug) &&
      normalized.some((g) => rule.keywords.includes(g))
    ) {
      return availableBySlug.get(rule.categorySlug)!;
    }
  }

  return (
    availableBySlug.get('casual') ||
    availableBySlug.get('arcade') ||
    categories[0]
  );
}

export function validateGamePayload(
  raw: Partial<Game>,
  categories: Category[]
): { valid: boolean; errors: string[]; normalized?: Omit<Game, 'createdAt' | 'updatedAt'> } {
  const errors: string[] = [];
  const title = (raw.title || '').trim();
  const slug = toSlug(raw.slug || title);
  const id = (raw.id || slug || '').trim();
  const description = (raw.description || '').trim();
  const thumbnailUrl = (raw.thumbnailUrl || '').trim();
  const gameUrl = (raw.gameUrl || '').trim();
  const provider = (raw.provider || '').trim();
  const instructions = (raw.instructions || '').trim();
  const categoryInput = (raw.category || '').trim().toLowerCase();

  const matchedCat = categories.find(
    (c) => c.slug === categoryInput || c.name.toLowerCase() === categoryInput
  );

  if (title.length < BLUEPRINT_LIMITS.TITLE_MIN || title.length > BLUEPRINT_LIMITS.TITLE_MAX) {
    errors.push(`Title must be ${BLUEPRINT_LIMITS.TITLE_MIN}–${BLUEPRINT_LIMITS.TITLE_MAX} characters.`);
  }
  if (!SLUG_REGEX.test(slug) || slug.length < 2) {
    errors.push('Slug must contain only lowercase letters, numbers, and hyphens.');
  }
  if (!ID_REGEX.test(id) || id.length < 2 || id.length > BLUEPRINT_LIMITS.ID_MAX) {
    errors.push('Game ID must be 2–80 alphanumeric/hyphen/underscore characters.');
  }
  if (
    description.length < BLUEPRINT_LIMITS.DESCRIPTION_MIN ||
    description.length > BLUEPRINT_LIMITS.DESCRIPTION_MAX
  ) {
    errors.push(
      `Description must be ${BLUEPRINT_LIMITS.DESCRIPTION_MIN}–${BLUEPRINT_LIMITS.DESCRIPTION_MAX} characters.`
    );
  }
  if (!matchedCat) {
    errors.push(`Unknown category "${raw.category || ''}". Select a valid GAMEWORLD category.`);
  }
  if (!isSafeAssetOrHttpsUrl(thumbnailUrl)) {
    errors.push('Thumbnail URL must be a valid HTTPS URL (max 500 chars).');
  }
  if (!isSafeGameSourceUrl(gameUrl)) {
    errors.push('Game URL must be a valid HTTPS embed URL (max 500 chars).');
  }
  if (
    provider.length < BLUEPRINT_LIMITS.PROVIDER_MIN ||
    provider.length > BLUEPRINT_LIMITS.PROVIDER_MAX
  ) {
    errors.push(
      `Provider must be ${BLUEPRINT_LIMITS.PROVIDER_MIN}–${BLUEPRINT_LIMITS.PROVIDER_MAX} characters.`
    );
  }
  if (instructions.length > BLUEPRINT_LIMITS.INSTRUCTIONS_MAX) {
    errors.push(`Instructions cannot exceed ${BLUEPRINT_LIMITS.INSTRUCTIONS_MAX} characters.`);
  }

  const tags = Array.isArray(raw.tags)
    ? Array.from(
        new Set(
          raw.tags
            .map((t) => String(t).trim())
            .filter((t) => t.length > 0 && t.length <= BLUEPRINT_LIMITS.TAG_MAX_LEN)
        )
      ).slice(0, BLUEPRINT_LIMITS.TAG_MAX_COUNT)
    : [];

  if (errors.length > 0 || !matchedCat) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    normalized: {
      id,
      title,
      slug,
      description,
      thumbnailUrl,
      category: matchedCat.slug,
      categoryName: matchedCat.name,
      gameUrl,
      provider,
      instructions,
      isPublished: Boolean(raw.isPublished),
      isFeatured: Boolean(raw.isFeatured),
      isRecommended: Boolean(raw.isRecommended),
      playCount: Math.max(0, Math.floor(Number(raw.playCount) || 0)),
      tags,
    },
  };
}

interface PlaygamaHit {
  id?: string | number;
  slug?: string;
  title?: string;
  description?: string;
  howToPlayText?: string;
  instructions?: string;
  gameURL?: string;
  gameUrl?: string;
  images?: unknown[];
  genres?: unknown[];
  tags?: unknown[];
}

export function isPlaygamaPayload(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
  const obj = parsed as Record<string, unknown>;
  return Array.isArray(obj.segments);
}

export function extractPlaygamaHits(parsed: unknown): PlaygamaHit[] {
  if (!isPlaygamaPayload(parsed)) return [];
  const obj = parsed as { segments: { hits?: unknown[] }[] };
  const hits: PlaygamaHit[] = [];
  for (const seg of obj.segments) {
    if (Array.isArray(seg.hits)) {
      for (const h of seg.hits) {
        if (h && typeof h === 'object') {
          hits.push(h as PlaygamaHit);
        }
      }
    }
  }
  return hits;
}

export function parsePlaygamaCatalogJson(
  parsed: unknown,
  categories: Category[],
  options?: { maxCount?: number }
): ImportRowResult[] {
  const allHits = extractPlaygamaHits(parsed);
  if (allHits.length === 0) {
    throw new Error('No Playgama game entries found inside segments[].hits[].');
  }

  const hits =
    options?.maxCount && options.maxCount > 0 ? allHits.slice(0, options.maxCount) : allHits;

  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  return hits.map((hit, idx) => {
    const rawTitle = String(hit.title ?? '').trim();
    const title = truncateText(rawTitle, BLUEPRINT_LIMITS.TITLE_MAX);

    const rawIdPart = toSlug(String(hit.id ?? idx + 1)) || String(idx + 1);
    let id = `pg-${rawIdPart}`.slice(0, BLUEPRINT_LIMITS.ID_MAX);
    if (usedIds.has(id)) {
      id = `pg-${rawIdPart}-${idx + 1}`.slice(0, BLUEPRINT_LIMITS.ID_MAX);
    }
    usedIds.add(id);

    let slug = toSlug(String(hit.slug || title || id));
    if (slug.length < 2) slug = id;
    if (usedSlugs.has(slug)) {
      const suffix = `-${rawIdPart}`;
      slug = `${slug.slice(0, BLUEPRINT_LIMITS.SLUG_MAX - suffix.length)}${suffix}`;
    }
    usedSlugs.add(slug);

    const gameUrl = String(hit.gameURL || hit.gameUrl || '').trim();
    const images = Array.isArray(hit.images)
      ? hit.images.map((u) => String(u ?? '').trim()).filter((u) => isSafeExternalHttpsUrl(u))
      : [];
    const thumbnailUrl = images[0] || '';

    const genres = Array.isArray(hit.genres)
      ? hit.genres.map((g) => String(g ?? '').trim()).filter(Boolean)
      : [];
    const matchedCat = mapPlaygamaGenresToCategory(genres, categories);

    const rawDesc = String(hit.description ?? '').trim();
    const description =
      rawDesc.length >= BLUEPRINT_LIMITS.DESCRIPTION_MIN
        ? truncateText(rawDesc, BLUEPRINT_LIMITS.DESCRIPTION_MAX)
        : truncateText(
            `${title} — Play this instant HTML5 ${matchedCat.name.toLowerCase()} game directly in your browser on GAMEWORLD.`,
            BLUEPRINT_LIMITS.DESCRIPTION_MAX
          );

    const rawInstructions = String(hit.howToPlayText || hit.instructions || '').trim();
    const instructions = truncateText(rawInstructions, BLUEPRINT_LIMITS.INSTRUCTIONS_MAX);

    const rawTags = [
      ...genres,
      ...(Array.isArray(hit.tags) ? hit.tags.map((t) => String(t ?? '').trim()) : []),
    ];
    const tags = Array.from(
      new Set(
        rawTags
          .map((t) => t.toLowerCase().trim())
          .filter((t) => t.length > 0 && t.length <= BLUEPRINT_LIMITS.TAG_MAX_LEN)
      )
    ).slice(0, BLUEPRINT_LIMITS.TAG_MAX_COUNT);

    if (!isSafeExternalHttpsUrl(gameUrl)) {
      return {
        row: idx + 1,
        title: title || `Playgama Game #${idx + 1}`,
        status: 'error',
        message: 'Missing or invalid HTTPS gameURL.',
      };
    }

    // Strictly enforce Draft status on all imported Playgama games (requires Admin approval)
    const result = validateGamePayload(
      {
        id,
        title,
        slug,
        description,
        thumbnailUrl,
        category: matchedCat.slug,
        gameUrl,
        provider: 'Playgama',
        instructions,
        isPublished: false,
        isFeatured: false,
        isRecommended: false,
        playCount: 0,
        tags,
      },
      categories
    );

    return {
      row: idx + 1,
      title: title || `Row ${idx + 1}`,
      status: result.valid ? 'valid' : 'error',
      message: result.errors.join(' '),
      game: result.normalized,
    };
  });
}

function parseCsvLines(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let current = '';
  let inQuotes = false;
  let row: string[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(current.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cells) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? '';
    });
    return obj;
  });
}

export function parseAndValidateGamesImport(
  content: string,
  format: 'json' | 'csv',
  categories: Category[],
  options?: { forceDraft?: boolean; maxCount?: number }
): ImportRowResult[] {
  const forceDraft = options?.forceDraft ?? true;
  let rawRecords: Record<string, unknown>[] = [];

  if (format === 'json') {
    const parsed = JSON.parse(content);
    if (isPlaygamaPayload(parsed)) {
      return parsePlaygamaCatalogJson(parsed, categories, { maxCount: options?.maxCount });
    }
    if (!Array.isArray(parsed)) {
      throw new Error(
        'JSON import must be an array of game objects or a Playgama catalog JSON ({ segments: [...] }).'
      );
    }
    rawRecords = parsed;
  } else {
    rawRecords = parseCsvLines(content);
    if (rawRecords.length === 0) {
      throw new Error('CSV must include a header row and at least one data row.');
    }
  }

  const slicedRecords =
    options?.maxCount && options.maxCount > 0 ? rawRecords.slice(0, options.maxCount) : rawRecords;

  return slicedRecords.map((rec, idx) => {
    const tagsRaw = rec.tags;
    const tags = Array.isArray(tagsRaw)
      ? tagsRaw.map(String)
      : typeof tagsRaw === 'string' && tagsRaw.trim().length > 0
      ? tagsRaw.split(/[;|]/).map((s) => s.trim())
      : [];

    const toBool = (val: unknown, fallback = false) => {
      if (typeof val === 'boolean') return val;
      if (typeof val === 'string') return val.toLowerCase() === 'true' || val === '1';
      return fallback;
    };

    const result = validateGamePayload(
      {
        id: typeof rec.id === 'string' ? rec.id : undefined,
        title: String(rec.title ?? ''),
        slug: typeof rec.slug === 'string' ? rec.slug : undefined,
        description: truncateText(String(rec.description ?? ''), BLUEPRINT_LIMITS.DESCRIPTION_MAX),
        thumbnailUrl: String(rec.thumbnailUrl ?? ''),
        category: String(rec.category ?? ''),
        gameUrl: String(rec.gameUrl ?? rec.gameURL ?? ''),
        provider: String(rec.provider ?? ''),
        instructions: truncateText(
          String(rec.instructions ?? rec.howToPlayText ?? ''),
          BLUEPRINT_LIMITS.INSTRUCTIONS_MAX
        ),
        isPublished: forceDraft ? false : toBool(rec.isPublished, false),
        isFeatured: forceDraft ? false : toBool(rec.isFeatured, false),
        isRecommended: forceDraft ? false : toBool(rec.isRecommended, false),
        playCount: Number(rec.playCount ?? 0),
        tags,
      },
      categories
    );

    return {
      row: idx + 1,
      title: String(rec.title ?? `Row ${idx + 1}`),
      status: result.valid ? 'valid' : 'error',
      message: result.errors.join(' '),
      game: result.normalized,
    };
  });
}
