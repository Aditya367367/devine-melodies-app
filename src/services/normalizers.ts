import {
  Track,
  Album,
  Artist,
  HomeScreenConfig,
  AppBranding,
  PaginatedResponse,
  AlbumTrackEntry,
} from '../types/music';
import { formatTotalDuration } from '../utils/format';

const DEFAULT_COVER = '/src/assets/images/album_sacred_resonance_1795070598832.jpg';
const DEFAULT_AVATAR = '/src/assets/images/artist_aria_vox_1795070591904.jpg';

const SLUG_TO_COVER: Record<string, string> = {
  'sacred-resonance': '/src/assets/images/album_sacred_resonance_1795070598832.jpg',
  'ethereal-echoes': '/src/assets/images/album_ethereal_echoes_1795070591358.jpg',
  'sufi-horizons': '/src/assets/images/album_sufi_horizons_1795070591961.jpg',
  'noor-e-ilahi': '/src/assets/images/album_sufi_horizons_1795070591961.jpg',
  'vedic-dawn-raaga': '/src/assets/images/album_sacred_resonance_1795070598832.jpg',
  'mystic-bansuri-raga': '/src/assets/images/album_ethereal_echoes_1795070591358.jpg',
  'aditya': '/src/assets/images/album_sufi_horizons_1795070591961.jpg',
};

export const normalizeTrack = (raw: any): Track => {
  if (!raw) {
    throw new Error('Raw track payload is empty');
  }

  const resolvedCover =
    raw.cover_art_url ||
    raw.cover_art ||
    raw.coverArt ||
    SLUG_TO_COVER[raw.slug] ||
    SLUG_TO_COVER[raw.album_slug] ||
    DEFAULT_COVER;

  return {
    id: String(raw.id || raw.slug || Math.random()),
    slug: raw.slug || '',
    title: raw.title || 'Untitled Track',
    artistDisplay: raw.artist_display || raw.artistDisplay || 'Divine Melodies Artist',
    artists: Array.isArray(raw.artists)
      ? raw.artists.map((a: any) => ({
          slug: a.slug || '',
          name: a.name || '',
          role: (a.role_name || a.role || 'Singer') as any,
        }))
      : [],
    albumSlug: raw.album_slug || raw.albumSlug || '',
    albumTitle: raw.album_title || raw.albumTitle || '',
    releaseYear: Number(raw.release_year || raw.releaseYear || 0),
    releaseDate: raw.release_date || raw.releaseDate || '',
    genre: raw.genre || '',
    language: (raw.language || 'Hindi') as any,
    label: (raw.label || 'DivineMelodies') as any,
    isrc: raw.isrc || '',
    durationSec: Number(raw.duration_seconds || raw.durationSec || 0),
    durationFormatted: raw.duration || raw.durationFormatted || '',
    coverArt: resolvedCover,
    audioUrl: raw.resolved_audio_url || raw.audio_url || raw.audioUrl || '',
    accentColor: raw.accent_color || raw.accentColor || '#22D3EE',
    baseFrequency: Number(raw.base_frequency || raw.baseFrequency || 220),
    bpm: Number(raw.bpm || 78),
    isFeatured: Boolean(raw.is_featured ?? raw.isFeatured),
    isTrending: Boolean(raw.is_trending ?? raw.isTrending),
    trendingRank: raw.order || raw.trendingRank || 1,
    description: raw.description || raw.backstory || '',
    backstory: raw.backstory || raw.description || '',
    producerCredits: raw.producer_credits || raw.producerCredits || '',
    lyrics: Array.isArray(raw.lyrics) ? raw.lyrics : [],
  };
};

/** One credited vocalist across all tracks → that name; several → "Various Artists"; none → empty. */
const inferAlbumArtist = (tracks: AlbumTrackEntry[]): string => {
  const names = Array.from(new Set(tracks.map((t) => t.featuredVocalist.trim()).filter(Boolean)));
  if (names.length === 1) return names[0];
  return names.length > 1 ? 'Various Artists' : '';
};

export const normalizeAlbum = (raw: any): Album => {
  if (!raw) {
    throw new Error('Raw album payload is empty');
  }

  const rawSongs = Array.isArray(raw.songs) ? raw.songs : [];
  const tracks: AlbumTrackEntry[] = rawSongs.map((s: any, idx: number) => ({
    trackNumber: Number(s.track_number || idx + 1),
    slug: s.slug || '',
    title: s.title || '',
    featuredVocalist: s.artist_display || '',
    durationFormatted: s.duration || '',
    durationSec: Number(s.duration_seconds || 0),
  }));

  return {
    id: String(raw.id || raw.slug || Math.random()),
    slug: raw.slug || '',
    title: raw.title || 'Untitled Album',
    primaryArtist: raw.primary_artist_name || raw.primaryArtist || inferAlbumArtist(tracks),
    artistSlug: raw.primary_artist_slug || raw.artistSlug || '',
    releaseYear: Number(raw.release_year || raw.releaseYear || 0),
    releaseDate: raw.release_date || raw.releaseDate || '',
    genre: raw.genre || '',
    songCount: Number(raw.song_count || raw.songCount || tracks.length || 0),
    totalDuration: raw.total_duration || raw.totalDuration
      || formatTotalDuration(tracks.reduce((sum, t) => sum + t.durationSec, 0)),
    coverArt: raw.cover_art_url || raw.cover_art || raw.coverArt || DEFAULT_COVER,
    isFeatured: Boolean(raw.is_featured ?? raw.isFeatured),
    auroraFrom: '#22D3EE',
    auroraVia: '#0B0B0E',
    tracks,
  };
};

export const normalizeArtist = (raw: any): Artist => {
  if (!raw) {
    throw new Error('Raw artist payload is empty');
  }

  return {
    id: String(raw.id || raw.slug || Math.random()),
    slug: raw.slug || '',
    name: raw.name || 'Artist',
    role: raw.role_display || raw.role || '',
    avatar: raw.avatar_url || raw.avatar || raw.avatar || DEFAULT_AVATAR,
    bannerArt: raw.banner_url || raw.banner_art || raw.bannerArt || DEFAULT_COVER,
    songCount: Number(raw.song_count || raw.songCount || 0),
    followers: String(raw.followers_count || raw.followers || ''),
    verified: Boolean(raw.is_verified ?? raw.verified ?? false),
    featured: Boolean(raw.is_featured ?? raw.featured),
    bio: raw.bio || '',
    location: raw.location || '',
    socials: {
      spotify: raw.spotify || '',
      appleMusic: raw.apple_music || '',
      youtube: raw.youtube || '',
      instagram: raw.instagram || raw.instagram_url || '',
    },
  };
};

export const normalizeHomeConfig = (raw: any): HomeScreenConfig => {
  if (!raw) {
    throw new Error('Raw home config payload is empty');
  }

  return {
    id: raw.id,
    title: raw.title || 'Music Production, Studio & Distribution for Independent Artists',
    subtitle: raw.subtitle || 'Featured releases & studio spotlight recorded live in Mumbai Studio A',
    heroImageUrl: raw.hero_image_url || raw.hero_image || null,
    featuredSong: raw.featured_song_detail ? normalizeTrack(raw.featured_song_detail) : null,
    primaryButtonText: raw.primary_button_text || 'Stream Master',
    secondaryButtonText: raw.secondary_button_text === 'View LP' ? 'View Album' : (raw.secondary_button_text || 'View Album'),
    secondaryRoute: (raw.secondary_route || 'album-detail') as any,
  };
};

export const normalizeBranding = (raw: any): AppBranding => {
  if (!raw) {
    throw new Error('Raw branding payload is empty');
  }

  return {
    id: raw.id,
    siteName: raw.site_name || 'Divine Melodies',
    tagline: raw.tagline || 'Music Production, Studio & Distribution',
    siteDescription: raw.site_description || '',
    logoUrl: raw.logo_url || raw.logo || null,
    faviconUrl: raw.favicon_url || raw.favicon || null,
    contactEmail: raw.contact_email || '',
    contactPhone: raw.contact_phone || '',
    contactAddress: raw.contact_address || '',
    spotifyUrl: raw.spotify_url || '',
    appleMusicUrl: raw.apple_music_url || '',
    youtubeUrl: raw.youtube_url || '',
    instagramUrl: raw.instagram_url || '',
  };
};

export const normalizePaginatedResponse = <T>(
  raw: any,
  itemNormalizer: (item: any) => T
): PaginatedResponse<T> => {
  if (!raw || !Array.isArray(raw.results)) {
    return {
      count: 0,
      totalPages: 1,
      currentPage: 1,
      pageSize: 10,
      next: null,
      previous: null,
      results: [],
    };
  }

  return {
    count: raw.count || raw.results.length,
    totalPages: raw.total_pages || 1,
    currentPage: raw.current_page || 1,
    pageSize: raw.page_size || raw.results.length,
    next: raw.next || null,
    previous: raw.previous || null,
    results: raw.results.map(itemNormalizer),
  };
};
