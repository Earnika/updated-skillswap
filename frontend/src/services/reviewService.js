import api from './api';

export const reviewService = {
  // Submit a review for a session
  submitReview: async (sessionId, reviewData) => {
    const response = await api.post(`/reviews/session/${sessionId}`, reviewData);
    return response.data;
  },

  // Get reviews for a user
  getUserReviews: async (userId, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/reviews/user/${userId}?${queryString}`);
    return response.data;
  },

  // Get review statistics for a user
  getReviewStats: async (userId) => {
    const response = await api.get(`/reviews/user/${userId}/stats`);
    return response.data;
  },

  // Get a specific review
  getReviewById: async (reviewId) => {
    const response = await api.get(`/reviews/${reviewId}`);
    return response.data;
  },

  // Update a review (if allowed)
  updateReview: async (reviewId, reviewData) => {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
  },

  // Delete a review (if allowed)
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },

  // Report a review
  reportReview: async (reviewId, reason) => {
    const response = await api.post(`/reviews/${reviewId}/report`, { reason });
    return response.data;
  },
};
