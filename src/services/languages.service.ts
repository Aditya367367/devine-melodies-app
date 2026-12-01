import apiClient from './api.service';
import { PaginatedResponse } from '../types/music';

export interface LanguageItem {
  id: number;
  name: string;
  slug: string;
  code: string;
  songCount: number;
  order: number;
}

export interface LanguageFilterParams {
  search?: string;
  page?: number;
}

export const getLanguages = async (params?: LanguageFilterParams): Promise<PaginatedResponse<LanguageItem>> => {
  const queryParams: Record<string, any> = {};
  if (params?.search) queryParams.search = params.search;
  if (params?.page) queryParams.page = params.page;
  const response = await apiClient.get('/languages/', { params: queryParams });
  const data = response.data;
  return {
    count: data.count || 0,
    totalPages: data.total_pages || 1,
    currentPage: data.current_page || 1,
    pageSize: data.page_size || 10,
    next: data.next,
    previous: data.previous,
    results: (data.results || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      code: item.code || '',
      songCount: item.song_count || 0,
      order: item.order || 0,
    })),
  };
};
