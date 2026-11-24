import apiClient from './api.service';
import { Album, PaginatedResponse } from '../types/music';
import { normalizeAlbum, normalizePaginatedResponse } from './normalizers';

export interface AlbumFilterParams {
  featured?: boolean;
  genre?: string;
  artist?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const getAlbums = async (params?: AlbumFilterParams): Promise<PaginatedResponse<Album>> => {
  const queryParams: Record<string, any> = {};

  if (params?.featured !== undefined) queryParams.featured = params.featured;
  if (params?.genre) queryParams.genre = params.genre;
  if (params?.artist) queryParams.artist = params.artist;
  if (params?.search) queryParams.search = params.search;
  if (params?.page) queryParams.page = params.page;
  if (params?.pageSize) queryParams.page_size = params.pageSize;

  const response = await apiClient.get('/albums/', { params: queryParams });
  return normalizePaginatedResponse(response.data, normalizeAlbum);
};

export const getAlbumBySlug = async (slug: string): Promise<Album> => {
  const response = await apiClient.get(`/albums/${slug}/`);
  return normalizeAlbum(response.data);
};

export default {
  getAlbums,
  getAlbumBySlug,
};
