import api from './axios';

export const categoryApi = {
  // Get all categories
  getAllCategories: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  // Get category by slug
  getCategoryBySlug: async (slug) => {
    const response = await api.get(`/categories/${slug}`);
    return response.data;
  },

  // Get news by category (Convenience wrapper, also in newsApi)
  getNewsByCategory: async (slug, params = {}) => {
    const response = await api.get(`/categories/${slug}/news`, { params });
    return response.data;
  },
};

export default categoryApi;
