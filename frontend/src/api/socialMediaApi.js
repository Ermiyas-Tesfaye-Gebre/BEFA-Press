import api from './axios';

const BASE_URL = '/admin/social';

export const socialMediaApi = {
  // === Platforms Configuration ===
  
  // Get all platform configurations
  getAllPlatforms: async () => {
    const response = await api.get(`${BASE_URL}/platforms`);
    return response.data;
  },

  // Get specific platform configuration
  getPlatform: async (platform) => {
    const response = await api.get(`${BASE_URL}/platforms/${platform}`);
    return response.data;
  },

  configureTelegram: async (data) => {
    const response = await api.post(`${BASE_URL}/platforms/telegram`, data);
    return response.data;
  },

  // Configure Facebook
  configureFacebook: async (data) => {
    const response = await api.post(`${BASE_URL}/platforms/facebook`, data);
    return response.data;
  },

  // Toggle Platform (Enable/Disable)
  togglePlatform: async (platform, enabled) => {
    const response = await api.put(`${BASE_URL}/platforms/${platform}/toggle`, null, {
        params: { enabled }
    });
    return response.data;
  },

  // === Connection Testing ===

  testTelegram: async () => {
    const response = await api.post(`${BASE_URL}/platforms/telegram/test`);
    return response.data;
  },

  // Test Facebook Connection
  testFacebook: async () => {
    const response = await api.post(`${BASE_URL}/platforms/facebook/test`);
    return response.data;
  },

  // === Share Queue Management ===

  // Get Queue
  getQueue: async (page = 0, size = 20, status = null) => {
    const params = { page, size };
    if (status) params.status = status;
    const response = await api.get(`${BASE_URL}/queue`, { params });
    return response.data;
  },

  // Get Stats
  getStats: async () => {
    const response = await api.get(`${BASE_URL}/stats`);
    return response.data;
  },

  // Retry Share
  retryShare: async (id) => {
    const response = await api.post(`${BASE_URL}/queue/${id}/retry`);
    return response.data;
  },

  // Cancel Share
  cancelShare: async (id) => {
    const response = await api.delete(`${BASE_URL}/queue/${id}`);
    return response.data;
  },
  
  // === Manual Test ===
  
  // Send Manual Test Message
  sendTestMessage: async (message) => {
      const response = await api.post(`${BASE_URL}/share/test`, null, {
          params: { message }
      });
      return response.data;
  }
};
