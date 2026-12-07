import axios from 'axios';
import { APP_CONFIG } from '../constants/theme';

let accessTokenProvider = null;
let refreshHandler = null;
let authFailureHandler = null;
let activeRefreshPromise = null;

const AUTH_SKIP_RETRY_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

export const setAccessTokenProvider = (provider) => {
  accessTokenProvider = provider;
};

export const setAuthLifecycleHandlers = ({ onRefresh, onAuthFailure }) => {
  refreshHandler = onRefresh;
  authFailureHandler = onAuthFailure;
};

export const apiClient = axios.create({
  baseURL: APP_CONFIG.apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = typeof accessTokenProvider === 'function' ? accessTokenProvider() : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const requestUrl = originalRequest?.url || '';

    const shouldSkip = AUTH_SKIP_RETRY_PATHS.some((path) => requestUrl.includes(path));

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkip &&
      typeof refreshHandler === 'function'
    ) {
      originalRequest._retry = true;
      try {
        if (!activeRefreshPromise) {
          activeRefreshPromise = refreshHandler().finally(() => {
            activeRefreshPromise = null;
          });
        }
        const newAccessToken = await activeRefreshPromise;
        if (newAccessToken) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        if (typeof authFailureHandler === 'function') {
          authFailureHandler();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const extractApiError = (error, fallback = 'An unexpected error occurred') => {
  if (error?.response?.data?.errors?.length) {
    return error.response.data.errors.map((e) => e.message).join(' • ');
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
};

export const fetchApiHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};
