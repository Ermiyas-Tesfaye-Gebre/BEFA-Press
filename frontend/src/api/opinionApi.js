import api from './axios';

export const opinionApi = {
  // ========== PUBLIC ENDPOINTS ==========
  
  // Get all approved opinions with pagination
  getOpinions: async (params = {}) => {
    const response = await api.get('/opinions', { params });
    return response.data;
  },

  // Get opinion by ID
  getOpinionById: async (id) => {
    const response = await api.get(`/opinions/${id}`);
    return response.data;
  },

  // Get opinion by slug
  getOpinionBySlug: async (slug) => {
    const response = await api.get(`/opinions/slug/${slug}`);
    return response.data;
  },

  // Get featured opinions
  getFeaturedOpinions: async () => {
    const response = await api.get('/opinions/featured');
    return response.data;
  },

  // Search opinions
  searchOpinions: async (query, params = {}) => {
    const response = await api.get('/opinions/search', {
      params: { q: query, ...params }
    });
    return response.data;
  },

  // Get opinions by author
  getOpinionsByAuthor: async (authorId, params = {}) => {
    const response = await api.get(`/opinions/author/${authorId}`, { params });
    return response.data;
  },

  // Increment view count
  incrementView: async (id) => {
    const response = await api.post(`/opinions/${id}/view`);
    return response.data;
  },

  // ========== INTELLECTUAL ENDPOINTS (Authenticated) ==========
  
  // Get my opinions
  getMyOpinions: async (params = {}) => {
    const response = await api.get('/intellectual/opinions', { params });
    return response.data;
  },

  // Create new opinion
  createOpinion: async (data) => {
    const response = await api.post('/intellectual/opinions', data);
    return response.data;
  },

  // Update opinion
  updateOpinion: async (id, data) => {
    const response = await api.put(`/intellectual/opinions/${id}`, data);
    return response.data;
  },

  // Submit opinion for review
  submitForReview: async (id) => {
    const response = await api.post(`/intellectual/opinions/${id}/submit`);
    return response.data;
  },

  // Delete opinion (only draft/rejected)
  deleteOpinion: async (id) => {
    const response = await api.delete(`/intellectual/opinions/${id}`);
    return response.data;
  },

  // ========== EXPORT & SHARE ==========
  
  // Get share links
  getShareLinks: async (id) => {
    const response = await api.get(`/share/opinion/${id}`);
    return response.data;
  },

  // Export to PDF (returns blob)
  exportToPdf: async (id) => {
    const response = await api.get(`/export/opinion/${id}/pdf`, {
      responseType: 'blob'
    });
    return response.data;
  },

  // Export to Word (returns blob)
  exportToWord: async (id) => {
    const response = await api.get(`/export/opinion/${id}/word`, {
      responseType: 'blob'
    });
    return response.data;
  },
};

export default opinionApi;
