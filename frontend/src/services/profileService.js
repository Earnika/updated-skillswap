import api from './api';

export const profileService = {
  // Get user profile by ID
  getProfile: async (userId) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // Get current user's profile
  getMyProfile: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/me', profileData);
    return response.data;
  },

  // Upload avatar
  uploadAvatar: async (formData) => {
    const response = await api.post('/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get user's skills offered
  getSkillsOffered: async (userId) => {
    const response = await api.get(`/users/${userId}/skills`);
    return response.data;
  },

  // Add skill offered
  addSkillOffered: async (skillData) => {
    const response = await api.post('/users/me/skills', skillData);
    return response.data;
  },

  // Update skill offered
  updateSkillOffered: async (skillId, skillData) => {
    const response = await api.put(`/users/me/skills/${skillId}`, skillData);
    return response.data;
  },

  // Delete skill offered
  deleteSkillOffered: async (skillId) => {
    const response = await api.delete(`/users/me/skills/${skillId}`);
    return response.data;
  },

  // Add skill wanted
  addSkillWanted: async (skillData) => {
    const response = await api.post('/users/me/skills-wanted', skillData);
    return response.data;
  },

  // Delete skill wanted
  deleteSkillWanted: async (skillId) => {
    const response = await api.delete(`/users/me/skills-wanted/${skillId}`);
    return response.data;
  },

  // Update availability
  updateAvailability: async (availabilityData) => {
    const response = await api.put('/users/me/availability', availabilityData);
    return response.data;
  },

  // Get user reviews
  getReviews: async (userId, limit = 5) => {
    const response = await api.get(`/users/${userId}/reviews?limit=${limit}`);
    return response.data;
  },

  // Calculate profile completion
  getProfileCompletion: async () => {
    const response = await api.get('/users/me/completion');
    return response.data;
  },

  // Get compatibility score with another user
  getCompatibilityScore: async (userId) => {
    const response = await api.get(`/users/${userId}/compatibility`);
    return response.data;
  },
};
