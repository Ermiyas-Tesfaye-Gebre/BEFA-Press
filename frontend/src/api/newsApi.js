import api from "./axios";

export const newsApi = {
  // Get all published news with pagination
  getNews: async (params = {}) => {
    const response = await api.get("/news", { params });
    return response.data;
  },

  // Get news by ID
  getNewsById: async (id) => {
    const response = await api.get(`/news/${id}`);
    return response.data;
  },

  // Get news by slug
  getNewsBySlug: async (slug) => {
    const response = await api.get(`/news/slug/${slug}`);
    return response.data;
  },

  // Get related news
  getRelatedNews: async (id, limit = 5) => {
    const response = await api.get(`/news/${id}/related`, {
      params: { limit },
    });
    return response.data;
  },

  // Get breaking news
  getBreakingNews: async (limit = 5) => {
    const response = await api.get("/news/breaking", { params: { limit } });
    return response.data;
  },

  // Get trending news
  getTrendingNews: async (limit = 10) => {
    const response = await api.get("/news/trending", { params: { limit } });
    return response.data;
  },

  // Get featured news
  getFeaturedNews: async () => {
    const response = await api.get("/news/featured");
    return response.data;
  },

  // Increment view count
  incrementView: async (id) => {
    const response = await api.post(`/news/${id}/view`);
    return response.data;
  },

  // Search news
  searchNews: async (query, params = {}) => {
    const response = await api.get("/news/search", {
      params: { q: query, ...params },
    });
    return response.data;
  },

  // Get news by category
  getNewsByCategory: async (categorySlug, params = {}) => {
    const response = await api.get(`/categories/${categorySlug}/news`, {
      params,
    });
    return response.data;
  },

  // Get share links for news
  getShareLinks: async (id) => {
    const response = await api.get(`/share/news/${id}`);
    return response.data;
  },

  // Export news to PDF (returns blob)
  exportToPdf: async (id) => {
    const response = await api.get(`/export/news/${id}/pdf`, {
      responseType: "blob",
    });
    return response.data;
  },

  // Export news to Word (returns blob)
  exportToWord: async (id) => {
    const response = await api.get(`/export/news/${id}/word`, {
      responseType: "blob",
    });
    return response.data;
  },
};

export default newsApi;
