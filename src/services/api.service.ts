import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Helper to dynamically extract the host machine's LAN IP from Metro bundler
const getDevHostIp = (): string | null => {
  try {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      (Constants as any).manifest?.debuggerHost ||
      (Constants as any).manifest2?.extra?.expoGo?.debuggerHost ||
      (Constants as any).manifest2?.extra?.expoClient?.hostUri;

    if (hostUri) {
      const ip = hostUri.split(':')[0];
      if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
        return ip;
      }
    }
  } catch { }
  return null;
};

// Resolve host URL based on environment and platform
export const getDefaultBaseUrl = (): string => {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configuredUrl && (__DEV__ || configuredUrl.startsWith('https://'))) {
    return configuredUrl.replace(/\/$/, '');
  }

  if (__DEV__) {
    // Dynamically use Metro's host IP on a physical device during development.
    const devHost = getDevHostIp();
    if (devHost) {
      return `http://${devHost}:8000/api`;
    }
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:8000/api';
    }
    return 'http://localhost:8000/api';
  }

  // Production API traffic must be explicitly configured over HTTPS.
  return '';
};

const BASE_URL = getDefaultBaseUrl();
const PUBLIC_API_KEY = process.env.EXPO_PUBLIC_API_KEY;

export interface NormalizedApiError {
  message: string;
  statusCode?: number;
  isNetworkError: boolean;
  originalError?: any;
}

export const normalizeError = (error: any): NormalizedApiError => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;
    if (axiosError.response) {
      const data = axiosError.response.data;
      const message =
        (typeof data === 'object' && data?.detail) ||
        (typeof data === 'object' && data?.message) ||
        (typeof data === 'string' && data) ||
        `Request failed with status ${axiosError.response.status}`;
      return {
        message,
        statusCode: axiosError.response.status,
        isNetworkError: false,
        originalError: error,
      };
    } else if (axiosError.request) {
      return {
        message: 'Network error: Server is unreachable. Check backend connection.',
        isNetworkError: true,
        originalError: error,
      };
    }
  }

  return {
    message: error?.message || 'An unexpected error occurred.',
    isNetworkError: false,
    originalError: error,
  };
};

// Create global Axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    ...(PUBLIC_API_KEY ? { 'X-API-Key': PUBLIC_API_KEY } : {}),
  },
});

// Request Interceptor: Attach API Key & dynamic base URL
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (PUBLIC_API_KEY) {
      config.headers['X-API-Key'] = PUBLIC_API_KEY;
    }
    const liveBase = getDefaultBaseUrl();
    if (liveBase && config.baseURL !== liveBase) {
      config.baseURL = liveBase;
    }
    return config;
  },
  (error) => Promise.reject(normalizeError(error))
);

// Response Interceptor: Normalize Errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeError(error))
);

export const setApiBaseUrl = (url: string) => {
  apiClient.defaults.baseURL = url;
};

export default apiClient;
