import api from './axios';

const moderationApi = {
  // === RULES ===
  getAllRules: async () => {
    const response = await api.get('/admin/moderation/rules');
    return response.data;
  },

  addRule: async (ruleData) => {
    // ruleData: { category, language, pattern }
    const response = await api.post('/admin/moderation/rules', ruleData);
    return response.data;
  },

  deleteRule: async (id) => {
    await api.delete(`/admin/moderation/rules/${id}`);
  },

  // === PENDING & REPORTED COMMENTS ===
  getPendingComments: async (page = 0, size = 10) => {
    const response = await api.get('/admin/comments/pending', {
      params: { page, size }
    });
    return response.data;
  },

  getReportedComments: async (page = 0, size = 10) => {
    const response = await api.get('/admin/comments/reported', {
      params: { page, size }
    });
    return response.data;
  },

  approveComment: async (commentId) => {
    const response = await api.put(`/admin/comments/${commentId}/approve`);
    return response.data;
  },

  rejectComment: async (commentId) => {
    const response = await api.put(`/admin/comments/${commentId}/reject`);
    return response.data;
  },

  // === USER REPORTS (with reasons) ===
  getReports: async (page = 0, size = 20) => {
    const response = await api.get('/admin/comments/reports', {
      params: { page, size }
    });
    return response.data;
  },

  resolveReport: async (reportId, resolution) => {
    // resolution: 'APPROVE' or 'REJECT'
    const response = await api.put(`/admin/comments/reports/${reportId}/resolve`, null, {
      params: { resolution }
    });
    return response.data;
  }
};

export default moderationApi;
