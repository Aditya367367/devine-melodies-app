
import axios, {
  AxiosError,
  AxiosInstance,
} from 'axios';

import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { reportApiReachable } from './connectivity';

// ======================================================
// FIND DEVELOPMENT COMPUTER IP
// ======================================================

const getDevHostIp = (): string | null => {
  try {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants as any).manifest?.debuggerHost ||
      (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
      (Constants as any).manifest2?.extra?.expoClient?.hostUri;

    if (hostUri) {
      const ip = hostUri.split(':')[0];

      if (
        ip &&
        ip !== 'localhost' &&
        ip !== '127.0.0.1'
      ) {
        return ip;
      }
    }
  } catch (error) {
    console.warn('Could not detect development IP:', error);
  }

  return null;
};

// ======================================================
// API BASE URL
// ======================================================

export const getDefaultBaseUrl = (): string => {
  const configuredUrl =
    process.env.EXPO_PUBLIC_API_URL?.trim();

  // Use configured URL in development and production.
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  // Development fallbacks.
  if (__DEV__) {
    const devHost = getDevHostIp();

    if (devHost) {
      return `http://${devHost}:8000/api`;
    }

    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:8000/api';
    }

    return 'http://localhost:8000/api';
  }

  console.error(
    'Production API URL is not configured. Set EXPO_PUBLIC_API_URL in the eas.json build profile.'
  );

  return '';
};

// ======================================================
// BASE CONFIGURATION
// ======================================================

const BASE_URL = getDefaultBaseUrl();

if (__DEV__) {
  console.log('API Base URL:', BASE_URL);
}

// ======================================================
// NORMALIZED ERROR TYPE
// ======================================================

export interface NormalizedApiError {
  message: string;
  statusCode?: number;
  isNetworkError: boolean;
  originalError?: any;
}

// ======================================================
// ERROR HANDLING
// ======================================================

export const normalizeError = (
  error: any
): NormalizedApiError => {

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;

    if (axiosError.response) {
      const data = axiosError.response.data;

      const serverMessage =
        typeof data === 'object' && data !== null
          ? data.detail || data.message
          : typeof data === 'string'
            ? data
            : null;

      return {
        message:
          typeof serverMessage === 'string'
            ? serverMessage
            : `Request failed with status ${axiosError.response.status}`,

        statusCode: axiosError.response.status,

        isNetworkError: false,

        originalError: error,
      };
    }

    if (axiosError.request) {
      return {
        message:
          'Could not reach Divine Melodies. Check your internet connection.',

        isNetworkError: true,

        originalError: error,
      };
    }
  }

  return {
    message:
      error?.message || 'An unexpected error occurred.',

    isNetworkError: false,

    originalError: error,
  };
};

// ======================================================
// AXIOS INSTANCE
// ======================================================

export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,

  timeout: 15000,

  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ======================================================
// REQUEST INTERCEPTOR
// ======================================================

apiClient.interceptors.request.use(
  (config) => {
    return config;
  },

  (error) => {
    return Promise.reject(normalizeError(error));
  }
);

// ======================================================
// RESPONSE INTERCEPTOR
// ======================================================

apiClient.interceptors.response.use(
  (response) => {
    reportApiReachable(true);
    return response;
  },

  (error) => {
    const normalized = normalizeError(error);
    // Any HTTP response (even 4xx/5xx) proves the server is reachable.
    reportApiReachable(!normalized.isNetworkError);
    return Promise.reject(normalized);
  }
);

// ======================================================
// MANUAL BASE URL UPDATE
// ======================================================

export const setApiBaseUrl = (url: string) => {
  apiClient.defaults.baseURL = url.trim().replace(/\/+$/, '');
};

export default apiClient;
