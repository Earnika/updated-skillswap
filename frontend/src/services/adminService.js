import api from './api';

export const adminService = {
  // Get platform statistics
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Get activity feed
  getActivityFeed: async (limit = 20) => {
    const response = await api.get(`/admin/activity?limit=${limit}`);
    return response.data;
  },

  // Get all users
  getAllUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/admin/users?${queryString}`);
    return response.data;
  },

  // Get user details
  getUserDetails: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  // Block user
  blockUser: async (userId, reason) => {
    const response = await api.put(`/admin/users/${userId}/block`, { reason });
    return response.data;
  },

  // Unblock user
  unblockUser: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/unblock`);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Make user admin
  makeAdmin: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/make-admin`);
    return response.data;
  },

  // Remove admin privileges
  removeAdmin: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/remove-admin`);
    return response.data;
  },

  // Get all sessions
  getAllSessions: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/admin/sessions?${queryString}`);
    return response.data;
  },
};
