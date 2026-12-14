import api from './axios';

export const userAdminApi = {
  // List all users with optional filters
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  // List system users (Admins, Editors, Reviewers, etc.)
  getSystemUsers: async (params = {}) => {
    const response = await api.get('/admin/users/system', { params });
    return response.data;
  },

  // List intellectuals
  getIntellectuals: async (params = {}) => {
    const response = await api.get('/admin/users/intellectuals', { params });
    return response.data;
  },

  // Count intellectuals pending identity review
  getPendingIntellectualCount: async () => {
    const response = await api.get('/admin/users/intellectuals/pending-count');
    return response.data;
  },

  // Securely stream applicant's National ID document as a Blob
  fetchUserNationalIdBlob: async (userId) => {
    const response = await api.get(`/admin/users/${userId}/national-id`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Approve or reject a contributor identity application
  reviewIntellectual: async (userId, action, reason = '') => {
    const response = await api.post(`/admin/users/${userId}/review`, { action, reason });
    return response.data;
  },

  // Search users
  searchUsers: async (query, params = {}) => {
    const response = await api.get('/admin/users/search', { params: { query, ...params } });
    return response.data;
  },

  // Get user by ID
  getUserById: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  // Create user
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  // Update user
  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  // Change status
  changeStatus: async (id, status, reason = null) => {
    const response = await api.patch(`/admin/users/${id}/status`, { status, reason });
    return response.data;
  },

  // Change role
  changeRole: async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  // Unlock account
  unlockAccount: async (id) => {
    const response = await api.post(`/admin/users/${id}/unlock`);
    return response.data;
  },

  // Reset password
  resetPassword: async (id) => {
    const response = await api.post(`/admin/users/${id}/reset-password`);
    return response.data;
  },

  // Delete user
  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Get audit logs
  getAuditLogs: async (params = {}) => {
    const response = await api.get('/admin/audit-logs', { params });
    return response.data;
  },

  // Get audit logs for user
  getAuditLogsForUser: async (userId, params = {}) => {
    const response = await api.get(`/admin/audit-logs/user/${userId}`, { params });
    return response.data;
  },

  // Get login history
  getLoginHistory: async (params = {}) => {
    const response = await api.get('/admin/login-history', { params });
    return response.data;
  },

  // Get login history for user
  getLoginHistoryForUser: async (userId, params = {}) => {
    const response = await api.get(`/admin/login-history/user/${userId}`, { params });
    return response.data;
  },

  // Get departments
  getDepartments: async () => {
    const response = await api.get('/admin/departments');
    return response.data;
  },

  // Create department
  createDepartment: async (data) => {
    const response = await api.post('/admin/departments', data);
    return response.data;
  },

  // Get roles (from backend role list - hardcoded for now)
  getRoles: () => {
    return [
      { name: 'ROLE_SUPER_ADMIN', label: 'Super Admin' },
      { name: 'ROLE_ADMIN', label: 'Admin' },
      { name: 'ROLE_EDITOR', label: 'Editor' },
      { name: 'ROLE_REVIEWER', label: 'Reviewer' },
      { name: 'ROLE_FINANCE_OFFICER', label: 'Finance Officer' },
      { name: 'ROLE_AUDITOR', label: 'Auditor' },
      { name: 'ROLE_INTELLECTUAL', label: 'Intellectual' },
      { name: 'ROLE_USER', label: 'User' },
    ];
  },

  getStatuses: () => {
    return ['PENDING', 'ACTIVE', 'REJECTED', 'SUSPENDED', 'LOCKED', 'DEACTIVATED'];
  },

  getVerificationStatuses: () => {
    return ['PENDING_REVIEW', 'APPROVED', 'REJECTED'];
  }
};

export default userAdminApi;
