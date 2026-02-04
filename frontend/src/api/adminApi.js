import api from './axios';

export const adminApi = {
  // ==================== NEWS MANAGEMENT ====================
  getNews: async (params = {}) => {
    const response = await api.get('/admin/news', { params });
    return response.data;
  },

  getNewsById: async (id) => {
    const response = await api.get(`/admin/news/${id}`);
    return response.data;
  },

  createNews: async (data) => {
    const response = await api.post('/admin/news', data);
    return response.data;
  },

  updateNews: async (id, data) => {
    const response = await api.put(`/admin/news/${id}`, data);
    return response.data;
  },

  deleteNews: async (id) => {
    const response = await api.delete(`/admin/news/${id}`);
    return response.data;
  },

  publishNews: async (id) => {
    const response = await api.put(`/admin/news/${id}/publish`);
    return response.data;
  },

  archiveNews: async (id) => {
    const response = await api.put(`/admin/news/${id}/archive`);
    return response.data;
  },

  // ==================== OPINION MANAGEMENT ====================
  getOpinions: async (params = {}) => {
    const response = await api.get('/admin/opinions', { params });
    return response.data;
  },

  getOpinionById: async (id) => {
    const response = await api.get(`/admin/opinions/${id}`);
    return response.data;
  },

  getPendingOpinions: async (params = {}) => {
    const response = await api.get('/admin/opinions/pending', { params });
    return response.data;
  },

  approveOpinion: async (id) => {
    const response = await api.put(`/admin/opinions/${id}/approve`);
    return response.data;
  },

  rejectOpinion: async (id, reason) => {
    const response = await api.put(`/admin/opinions/${id}/reject`, null, { params: { reason } });
    return response.data;
  },

  setOpinionFeatured: async (id, featured) => {
    const response = await api.put(`/admin/opinions/${id}/featured`, null, { params: { featured } });
    return response.data;
  },

  deleteOpinion: async (id) => {
    const response = await api.delete(`/admin/opinions/${id}`);
    return response.data;
  },

  // ==================== COMMENT MODERATION ====================
  getPendingComments: async (params = {}) => {
    const response = await api.get('/admin/comments/pending', { params });
    return response.data;
  },

  getReportedComments: async (params = {}) => {
    const response = await api.get('/admin/comments/reported', { params });
    return response.data;
  },

  approveComment: async (id) => {
    const response = await api.put(`/admin/comments/${id}/approve`);
    return response.data;
  },

  rejectComment: async (id) => {
    const response = await api.put(`/admin/comments/${id}/reject`);
    return response.data;
  },

  // ==================== CATEGORY MANAGEMENT ====================
  createCategory: async (data) => {
    const response = await api.post('/admin/categories', data);
    return response.data;
  },

  updateCategory: async (id, data) => {
    const response = await api.put(`/admin/categories/${id}`, data);
    return response.data;
  },

  deleteCategory: async (id) => {
    const response = await api.delete(`/admin/categories/${id}`);
    return response.data;
  },

  // ==================== SUBSCRIPTION MANAGEMENT ====================
  getSubscriptions: async (params = {}) => {
    const response = await api.get('/admin/subscriptions', { params });
    return response.data;
  },

  extendSubscription: async (id, days) => {
    const response = await api.put(`/admin/subscriptions/${id}/extend`, null, { params: { days } });
    return response.data;
  },

  updateSubscriptionStatus: async (id, status) => {
    const response = await api.put(`/admin/subscriptions/${id}/status`, null, { params: { status } });
    return response.data;
  },

  sendPromotionalEmail: async (data) => {
    const response = await api.post('/admin/subscriptions/send-promotional', data);
    return response.data;
  },
};

export default adminApi;
