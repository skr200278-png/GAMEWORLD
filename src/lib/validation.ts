import type { Category, Game, ImportRowResult } from '../types';

export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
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
  if (/^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(url)) return true;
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
  if (/^\/play\/[a-z0-9-]+\/index\.html$/.test(url)) return true;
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
  if (!ID_REGEX.test(id) || id.length < 2 || id.length > 80) {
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
    errors.push('Thumbnail URL must be HTTPS or an approved local asset path.');
  }
  if (!isSafeGameSourceUrl(gameUrl)) {
    errors.push('Game URL must be HTTPS or a verified /play/<slug>/index.html bundle.');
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
    ? raw.tags
        .map((t) => String(t).trim())
        .filter((t) => t.length > 0 && t.length <= BLUEPRINT_LIMITS.TAG_MAX_LEN)
        .slice(0, BLUEPRINT_LIMITS.TAG_MAX_COUNT)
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
  categories: Category[]
): ImportRowResult[] {
  let rawRecords: Record<string, unknown>[] = [];
  if (format === 'json') {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) {
      throw new Error('JSON import must be an array of game objects.');
    }
    rawRecords = parsed;
  } else {
    rawRecords = parseCsvLines(content);
    if (rawRecords.length === 0) {
      throw new Error('CSV must include a header row and at least one data row.');
    }
  }

  return rawRecords.map((rec, idx) => {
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
        description: String(rec.description ?? ''),
        thumbnailUrl: String(rec.thumbnailUrl ?? ''),
        category: String(rec.category ?? ''),
        gameUrl: String(rec.gameUrl ?? ''),
        provider: String(rec.provider ?? ''),
        instructions: String(rec.instructions ?? ''),
        isPublished: toBool(rec.isPublished, false),
        isFeatured: toBool(rec.isFeatured, false),
        isRecommended: toBool(rec.isRecommended, false),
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
