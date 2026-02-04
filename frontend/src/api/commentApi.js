import api from './axios';

export const commentApi = {
  // ==================== NEWS COMMENTS ====================
  getNewsComments: async (newsId, params = {}) => {
    const response = await api.get(`/comments/news/${newsId}`, { params });
    return response.data;
  },

  createNewsComment: async (newsId, data) => {
    const response = await api.post(`/comments/news/${newsId}`, data);
    return response.data;
  },

  getNewsCommentCount: async (newsId) => {
    const response = await api.get(`/comments/news/${newsId}/count`);
    return response.data;
  },

  // ==================== OPINION COMMENTS ====================
  getOpinionComments: async (opinionId, params = {}) => {
    const response = await api.get(`/comments/opinion/${opinionId}`, { params });
    return response.data;
  },

  createOpinionComment: async (opinionId, data) => {
    const response = await api.post(`/comments/opinion/${opinionId}`, data);
    return response.data;
  },

  // ==================== REPLIES ====================
  getReplies: async (commentId) => {
    const response = await api.get(`/comments/${commentId}/replies`);
    return response.data;
  },

  // ==================== LIKES ====================
  likeComment: async (commentId) => {
    const response = await api.post(`/comments/${commentId}/like`);
    return response.data;
  },

  unlikeComment: async (commentId) => {
    const response = await api.delete(`/comments/${commentId}/like`);
    return response.data;
  },

  // ==================== REPORTING ====================
  reportComment: async (commentId, data) => {
    // data: { reason: 'INSULT', description?: '...' }
    const response = await api.post(`/comments/${commentId}/report`, data);
    return response.data;
  },

  deleteComment: async (commentId) => {
    const response = await api.delete(`/comments/${commentId}`);
    return response.data;
  },
};

export default commentApi;
