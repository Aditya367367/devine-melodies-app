import apiClient from './api.service';
import { Artist, PaginatedResponse } from '../types/music';
import { normalizeArtist, normalizePaginatedResponse } from './normalizers';

export interface ArtistFilterParams {
  featured?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const getArtists = async (params?: ArtistFilterParams): Promise<PaginatedResponse<Artist>> => {
  const queryParams: Record<string, any> = {};

  if (params?.featured !== undefined) queryParams.featured = params.featured;
  if (params?.search) queryParams.search = params.search;
  if (params?.page) queryParams.page = params.page;
  if (params?.pageSize) queryParams.page_size = params.pageSize;

  const response = await apiClient.get('/artists/', { params: queryParams });
  return normalizePaginatedResponse(response.data, normalizeArtist);
};

export const getArtistBySlug = async (slug: string): Promise<Artist> => {
  const response = await apiClient.get(`/artists/${slug}/`);
  return normalizeArtist(response.data);
};

export default {
  getArtists,
  getArtistBySlug,
};
