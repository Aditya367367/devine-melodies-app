import apiClient from './api.service';
import { AppBranding } from '../types/music';
import { normalizeBranding } from './normalizers';

export const getBranding = async (): Promise<AppBranding> => {
  const response = await apiClient.get('/branding/');
  return normalizeBranding(response.data);
};

export default {
  getBranding,
};
