import api from './axios';

export const adApi = {
  // Public
  fetchAd: async (zone) => {
    try {
      const response = await api.get('/ads/fetch', { params: { zone } });
      if (response.status === 204) return null; // No content
      return response.data;
    } catch (error) {
      console.error('Failed to fetch ad', error);
      return null;
    }
  },

  trackClick: async (id) => {
    try {
      await api.get(`/ads/${id}/click`);
    } catch (error) {
      console.error('Failed to track click', error);
    }
  },

  // Admin
  getAllAds: async (page = 0, size = 10) => {
    const response = await api.get('/admin/ads', { params: { page, size } });
    return response.data;
  },

  createAd: async (data) => {
    const response = await api.post('/admin/ads', data);
    return response.data;
  },

  updateAd: async (id, data) => {
    const response = await api.put(`/admin/ads/${id}`, data);
    return response.data;
  },

  deleteAd: async (id) => {
    const response = await api.delete(`/admin/ads/${id}`);
    return response.data;
  }
};

export default adApi;
