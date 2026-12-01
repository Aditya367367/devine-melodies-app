import apiClient, { normalizeError } from './api.service';
import { GenreItem, PaginatedResponse } from '../types/music';

export interface GenreFilterParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export const getGenres = async (params?: GenreFilterParams): Promise<PaginatedResponse<GenreItem>> => {
  try {
    const queryParams: Record<string, any> = {};
    if (params?.search) queryParams.search = params.search;
    if (params?.page) queryParams.page = params.page;
    if (params?.pageSize) queryParams.page_size = params.pageSize;

    const response = await apiClient.get('/genres/', { params: queryParams });
    const data = response.data;
    const rawList = Array.isArray(data.results) ? data.results : (Array.isArray(data) ? data : []);

    const results: GenreItem[] = rawList.map((g: any) => ({
      id: Number(g.id || 0),
      name: String(g.name || 'General'),
      slug: String(g.slug || ''),
      description: String(g.description || ''),
      songCount: Number(g.song_count || 0),
      order: Number(g.order || 0),
    }));

    return {
      count: data.count || results.length,
      totalPages: data.total_pages || 1,
      currentPage: data.current_page || 1,
      pageSize: data.page_size || results.length,
      next: data.next || null,
      previous: data.previous || null,
      results,
    };
  } catch (err) {
    throw normalizeError(err);
  }
};
