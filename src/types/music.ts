export type ScreenRoute =
  | 'home'
  | 'songs'
  | 'privacy-policy'
  | 'support'
  | 'song-detail'
  | 'albums'
  | 'album-detail'
  | 'artists'
  | 'artist-detail'
  | 'movies'
  | 'movie-detail'
  | 'services'
  | 'distribution'
  | 'links'
  | 'licenses'
  | 'contact';

export interface ArtistCredit {
  slug: string;
  name: string;
  role: 'Singer' | 'Composer' | 'Producer' | 'Lyricist' | 'Ensemble';
}

export interface LyricLine {
  timeSec: number;
  text: string;
  isChorus?: boolean;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  artistDisplay: string;
  artists: ArtistCredit[];
  albumSlug: string;
  albumTitle: string;
  releaseYear: number;
  releaseDate: string;
  genre: string;
  language: 'Hindi' | 'Punjabi' | 'Sanskrit' | 'English' | 'Marathi' | 'Bhojpuri';
  label: 'DivineMelodies' | 'Indie Soul' | 'Sacred Ragas';
  isrc: string;
  durationSec: number;
  durationFormatted: string;
  coverArt: string;
  accentColor: string;
  baseFrequency: number;
  bpm: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  audioUrl?: string;
  trendingRank?: number;
  description?: string;
  backstory: string;
  producerCredits: string;
  lyrics: LyricLine[];
}

export interface HomeScreenConfig {
  id?: number;
  title: string;
  subtitle: string;
  heroImageUrl?: string | null;
  featuredSong?: Track | null;
  primaryButtonText: string;
  secondaryButtonText: string;
  secondaryRoute: ScreenRoute;
}

export interface AppBranding {
  id?: number;
  siteName: string;
  tagline: string;
  siteDescription: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  spotifyUrl?: string;
  appleMusicUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
}

export interface PaginatedResponse<T> {
  count: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface GenreItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  songCount: number;
  order: number;
}

export interface LanguageItem {
  id: number;
  name: string;
  slug: string;
  code: string;
  songCount: number;
  order: number;
}

export interface AlbumTrackEntry {
  trackNumber: number;
  slug: string;
  title: string;
  featuredVocalist: string;
  durationFormatted: string;
  durationSec: number;
  audioUrl?: string;
}

export interface Album {
  id: string;
  slug: string;
  title: string;
  primaryArtist: string;
  artistSlug: string;
  releaseYear: number;
  releaseDate: string;
  genre: string;
  songCount: number;
  totalDuration: string;
  coverArt: string;
  isFeatured: boolean;
  auroraFrom: string;
  auroraVia: string;
  tracks: AlbumTrackEntry[];
}

export interface Artist {
  id: string;
  slug: string;
  name: string;
  role: string;
  avatar: string;
  bannerArt: string;
  songCount: number;
  followers: string;
  verified: boolean;
  featured: boolean;
  bio: string;
  location: string;
  socials: {
    spotify: string;
    appleMusic: string;
    youtube: string;
    instagram: string;
  };
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  director: string;
  releaseYear: number;
  duration: string;
  genres: string[];
  thumbnail: string;
  isLocked: boolean;
  accessKey: string;
  synopsis: string;
  castAndMusicians: { name: string; role: string }[];
}

export interface StudioService {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  turnaround: string;
  iconKey: 'sliders' | 'mic' | 'waveform' | 'globe' | 'film' | 'shield';
}

export interface DistributionPartner {
  id: string;
  name: string;
  region: string;
  reach: string;
  accent: string;
}
