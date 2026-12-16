export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminGrant {
  uid: string;
  email: string;
  grantedBy: string;
  createdAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Game {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  category: string;
  categoryName: string;
  gameUrl: string;
  provider: string;
  instructions: string;
  isPublished: boolean;
  isFeatured: boolean;
  isRecommended: boolean;
  playCount: number;
  tags: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  isLocalSample?: boolean;
}

export interface FavoriteRecord {
  uid: string;
  gameId: string;
  gameSlug: string;
  gameTitle: string;
  gameThumbnail: string;
  gameCategory: string;
  createdAt?: unknown;
}

export interface PlayHistoryRecord {
  uid: string;
  gameId: string;
  gameSlug: string;
  gameTitle: string;
  gameThumbnail: string;
  gameCategory: string;
  playCount: number;
  lastPlayedAt?: unknown;
}

export interface AdPlacementConfig {
  enabled: boolean;
  label: string;
  adUrl: string;
  scriptUrl: string;
  width: number;
  height: number;
}

export interface AdConfig {
  provider: 'none' | 'adsterra' | 'custom';
  homeBanner: AdPlacementConfig;
  betweenSections: AdPlacementConfig;
  gamePageBanner: AdPlacementConfig;
  footerBanner: AdPlacementConfig;
  smartlink: {
    enabled: boolean;
    label: string;
    url: string;
  };
}

export interface SocialLinks {
  twitter?: string;
  discord?: string;
  youtube?: string;
  github?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl?: string;
  seoTitle: string;
  seoDescription: string;
  contactEmail?: string;
  socialLinks?: SocialLinks;
  adsEnabled: boolean;
  adConfig?: AdConfig;
  updatedAt?: unknown;
}

export interface ImportRowResult {
  row: number;
  title: string;
  status: 'valid' | 'error';
  message?: string;
  game?: Omit<Game, 'createdAt' | 'updatedAt'>;
}
