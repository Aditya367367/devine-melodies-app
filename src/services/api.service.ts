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
  } catch {}
  return null;
};

// Resolve host URL based on environment and platform
const getDefaultBaseUrl = (): string => {
  // 1. If explicit environment variable is configured
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 2. Dynamically use Metro bundler host IP (reaches host machine from physical phones over Wi-Fi)
  const devHost = getDevHostIp();
  if (devHost) {
    return `http://${devHost}:8000/api`;
  }

  // 3. Fallback for physical device on LAN
  if (Platform.OS === 'android') {
    return 'http://192.168.1.15:8000/api';
  }

  return 'http://localhost:8000/api';
};

const BASE_URL = getDefaultBaseUrl();
const MASTER_API_KEY = process.env.EXPO_PUBLIC_API_KEY || 'dm-secret-key-prod-2026-divinemelodies-secure-master-key';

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
    'X-API-Key': MASTER_API_KEY,
  },
});

// Request Interceptor: Attach API Key
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers['X-API-Key'] = MASTER_API_KEY;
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
