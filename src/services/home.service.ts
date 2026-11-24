import apiClient from './api.service';
import { HomeScreenConfig } from '../types/music';
import { normalizeHomeConfig } from './normalizers';

export const getHomeConfig = async (): Promise<HomeScreenConfig> => {
  const response = await apiClient.get('/home/');
  return normalizeHomeConfig(response.data);
};

export default {
  getHomeConfig,
};
