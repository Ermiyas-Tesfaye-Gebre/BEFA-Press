import api from './axios';

const dashboardApi = {
  getStats: async () => {
    const response = await api.get('/admin/dashboard/stats');
    return response.data;
  },

  getActivity: async () => {
    const response = await api.get('/admin/dashboard/activity');
    return response.data;
  },

  getNotifications: async () => {
    const response = await api.get('/admin/notifications');
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/admin/notifications/unread-count');
    return response.data;
  },

  markAsRead: async (id) => {
    await api.put(`/admin/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    await api.put('/admin/notifications/read-all');
  },

  deleteNotification: async (id) => {
    await api.delete(`/admin/notifications/${id}`);
  },

  clearAllNotifications: async () => {
    await api.delete('/admin/notifications');
  }
};

export default dashboardApi;
