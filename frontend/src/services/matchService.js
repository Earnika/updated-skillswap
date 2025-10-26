import api from './api';

export const matchService = {
  // Get match recommendations with filters
  getRecommendations: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/matches/recommendations?${queryString}`);
    return response.data;
  },

  // Get a specific match by ID
  getMatchById: async (matchId) => {
    const response = await api.get(`/matches/${matchId}`);
    return response.data;
  },

  // Connect with a match (send connection request)
  connectWithMatch: async (matchId, message = '') => {
    const response = await api.post(`/matches/connect/${matchId}`, { message });
    return response.data;
  },

  // Get match details with compatibility analysis
  getMatchDetails: async (userId) => {
    const response = await api.get(`/matches/details/${userId}`);
    return response.data;
  },

  // Get user's connections
  getConnections: async () => {
    const response = await api.get('/matches/connections');
    return response.data;
  },

  // Accept/reject connection request
  respondToConnection: async (connectionId, status) => {
    const response = await api.put(`/matches/connections/${connectionId}`, { status });
    return response.data;
  },
};
