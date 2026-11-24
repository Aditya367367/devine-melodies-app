import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';

// Resolve host URL based on platform
const getDefaultBaseUrl = (): string => {
  if (Platform.OS === 'android') {
    // 10.0.2.2 maps to host localhost on Android emulator
    return 'http://10.0.2.2:8000/api';
  }
  return 'http://localhost:8000/api';
};

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || getDefaultBaseUrl();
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
