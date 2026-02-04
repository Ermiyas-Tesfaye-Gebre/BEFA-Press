import api from './axios';

const settingsApi = {
  // Admin endpoints
  getSettings: async () => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings);
    return response.data;
  },

  getTimezones: async () => {
    const response = await api.get('/admin/settings/timezones');
    return response.data;
  },

  getLanguages: async () => {
    const response = await api.get('/admin/settings/languages');
    return response.data;
  },

  // Public endpoint
  getPublicSettings: async () => {
    const response = await api.get('/public/settings');
    return response.data;
  }
};

export default settingsApi;
