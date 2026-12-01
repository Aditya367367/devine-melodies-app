import apiClient from './api.service';
import { Track, PaginatedResponse } from '../types/music';
import { normalizeTrack, normalizePaginatedResponse } from './normalizers';

export interface SongFilterParams {
  trending?: boolean;
  featured?: boolean;
  genre?: string;
  language?: string;
  album?: string;
  artist?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const getSongs = async (params?: SongFilterParams): Promise<PaginatedResponse<Track>> => {
  const queryParams: Record<string, any> = {};

  if (params?.trending !== undefined) queryParams.trending = params.trending;
  if (params?.featured !== undefined) queryParams.featured = params.featured;
  if (params?.genre) queryParams.genre = params.genre;
  if (params?.language) queryParams.language = params.language;
  if (params?.album) queryParams.album = params.album;
  if (params?.artist) queryParams.artist = params.artist;
  if (params?.search) queryParams.search = params.search;
  if (params?.page) queryParams.page = params.page;
  if (params?.pageSize) queryParams.page_size = params.pageSize;

  const response = await apiClient.get('/songs/', { params: queryParams });
  return normalizePaginatedResponse(response.data, normalizeTrack);
};

/**
 * Specifically fetches tracks where is_trending=true for the Trending section
 */
export const getTrendingSongs = async (): Promise<Track[]> => {
  const response = await apiClient.get('/songs/', { params: { trending: 'true' } });
  const paginated = normalizePaginatedResponse(response.data, normalizeTrack);
  return paginated.results;
};

export const getSongBySlug = async (slug: string): Promise<Track> => {
  const response = await apiClient.get(`/songs/${slug}/`);
  return normalizeTrack(response.data);
};

export default {
  getSongs,
  getTrendingSongs,
  getSongBySlug,
};
