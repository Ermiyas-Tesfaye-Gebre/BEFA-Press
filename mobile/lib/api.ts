import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// API base URL - Android emulator uses 10.0.2.2 to reach host machine
const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:9090/api/v1',
  default: 'http://localhost:9090/api/v1',
});

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth token storage key
const AUTH_TOKEN_KEY = '@befa_press_token';
const REFRESH_TOKEN_KEY = '@befa_press_refresh_token';

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, accessToken);
          await AsyncStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY]);
      }
    }

    return Promise.reject(error);
  }
);

// API methods
export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  register: (data: { fullName: string; email: string; password: string }) =>
    apiClient.post('/auth/register', data),
  logout: () => apiClient.post('/auth/logout'),

  // News
  getNews: (page = 0, size = 20) =>
    apiClient.get(`/news?page=${page}&size=${size}`),
  getNewsBySlug: (slug: string) => apiClient.get(`/news/slug/${slug}`),
  getBreakingNews: (limit = 5) => apiClient.get(`/news/breaking?limit=${limit}`),
  getTrendingNews: (limit = 10) => apiClient.get(`/news/trending?limit=${limit}`),
  getFeaturedNews: (limit = 5) => apiClient.get(`/news/featured?limit=${limit}`),
  searchNews: (query: string, page = 0, size = 20) =>
    apiClient.get(`/news/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`),

  // Opinions
  getOpinions: (page = 0, size = 20) =>
    apiClient.get(`/opinions?page=${page}&size=${size}`),
  getOpinionBySlug: (slug: string) => apiClient.get(`/opinions/slug/${slug}`),
  getFeaturedOpinions: (limit = 5) => apiClient.get(`/opinions/featured?limit=${limit}`),
  searchOpinions: (query: string, page = 0, size = 20) =>
    apiClient.get(`/opinions/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`),

  // Categories
  getCategories: () => apiClient.get('/categories'),
  getNewsByCategory: (categoryId: number, page = 0, size = 20) =>
    apiClient.get(`/news/category/${categoryId}?page=${page}&size=${size}`),
  getNewsByCategorySlug: (slug: string, page = 0, size = 20) =>
    apiClient.get(`/categories/${slug}/news?page=${page}&size=${size}`),
};

// Token management
export const authStorage = {
  setTokens: async (accessToken: string, refreshToken: string) => {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  getAccessToken: () => AsyncStorage.getItem(AUTH_TOKEN_KEY),
  getRefreshToken: () => AsyncStorage.getItem(REFRESH_TOKEN_KEY),
  clearTokens: () =>
    AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY]),
};

export default apiClient;
