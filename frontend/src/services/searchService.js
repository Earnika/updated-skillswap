import api from './api';

export const searchService = {
  // Global search
  globalSearch: async (query, limit = 5) => {
    const response = await api.get(`/search?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  },

  // Search users
  searchUsers: async (query, limit = 10) => {
    const response = await api.get(`/search/users?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  },

  // Search skills
  searchSkills: async (query, limit = 10) => {
    const response = await api.get(`/search/skills?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  },

  // Explore skills
  exploreSkills: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/search/explore?${queryString}`);
    return response.data;
  },

  // Get trending skills
  getTrendingSkills: async (limit = 10) => {
    const response = await api.get(`/search/trending?limit=${limit}`);
    return response.data;
  },

  // Get top teachers
  getTopTeachers: async (limit = 10) => {
    const response = await api.get(`/search/top-teachers?limit=${limit}`);
    return response.data;
  },

  // Get recently joined members
  getRecentlyJoined: async (limit = 10) => {
    const response = await api.get(`/search/recently-joined?limit=${limit}`);
    return response.data;
  },
};
