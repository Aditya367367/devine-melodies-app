import { Platform } from 'react-native';
import Constants from 'expo-constants';
import apiClient from './api.service';

export type SupportCategory = 'general' | 'playback' | 'account' | 'licensing' | 'studio' | 'bug';

export interface SupportRequest {
  name: string;
  email: string;
  category: SupportCategory;
  subject: string;
  message: string;
  /** Honeypot: must stay empty. */
  website?: string;
}

export interface SupportResponse {
  reference: string;
  emailSent: boolean;
  message?: string;
}

/** Field-level validation errors returned by the API (DRF format). */
export type SupportFieldErrors = Partial<Record<keyof SupportRequest, string>>;

export const submitSupportTicket = async (payload: SupportRequest): Promise<SupportResponse> => {
  const response = await apiClient.post('/support/', {
    ...payload,
    platform: Platform.OS,
    app_version: Constants.expoConfig?.version ?? '',
  }, { timeout: 20000 });
  return {
    reference: response.data?.reference ?? '',
    emailSent: Boolean(response.data?.email_sent),
    message: response.data?.message,
  };
};

/** Pull DRF field errors (`{ email: ["Enter a valid email address."] }`) out of a normalized error. */
export const extractFieldErrors = (error: any): SupportFieldErrors => {
  const data = error?.originalError?.response?.data;
  if (!data || typeof data !== 'object') return {};
  const out: SupportFieldErrors = {};
  (['name', 'email', 'category', 'subject', 'message'] as const).forEach((key) => {
    const value = data[key];
    if (Array.isArray(value) && value.length) out[key] = String(value[0]);
    else if (typeof value === 'string') out[key] = value;
  });
  return out;
};
