import api from './api';

export const sessionService = {
  // Get all sessions with filters
  getSessions: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/sessions?${queryString}`);
    return response.data;
  },

  // Get upcoming sessions
  getUpcomingSessions: async () => {
    const response = await api.get('/sessions/upcoming');
    return response.data;
  },

  // Get pending requests (sent and received)
  getPendingRequests: async () => {
    const response = await api.get('/sessions/pending');
    return response.data;
  },

  // Get past sessions
  getPastSessions: async () => {
    const response = await api.get('/sessions/past');
    return response.data;
  },

  // Get cancelled sessions
  getCancelledSessions: async () => {
    const response = await api.get('/sessions/cancelled');
    return response.data;
  },

  // Get session by ID
  getSessionById: async (sessionId) => {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  },

  // Request a new session
  requestSession: async (sessionData) => {
    const response = await api.post('/sessions/request', sessionData);
    return response.data;
  },

  // Accept session request
  acceptSession: async (sessionId) => {
    const response = await api.put(`/sessions/${sessionId}/accept`);
    return response.data;
  },

  // Decline session request
  declineSession: async (sessionId, reason = '') => {
    const response = await api.put(`/sessions/${sessionId}/decline`, { reason });
    return response.data;
  },

  // Cancel session
  cancelSession: async (sessionId, reason = '') => {
    const response = await api.put(`/sessions/${sessionId}/cancel`, { reason });
    return response.data;
  },

  // Reschedule session
  rescheduleSession: async (sessionId, newDateTime) => {
    const response = await api.put(`/sessions/${sessionId}/reschedule`, { 
      dateTime: newDateTime 
    });
    return response.data;
  },

  // Mark session as completed
  completeSession: async (sessionId) => {
    const response = await api.put(`/sessions/${sessionId}/complete`);
    return response.data;
  },

  // Leave a review for a session
  leaveReview: async (sessionId, reviewData) => {
    const response = await api.post(`/sessions/${sessionId}/review`, reviewData);
    return response.data;
  },

  // Get session messages/chat
  getSessionMessages: async (sessionId) => {
    const response = await api.get(`/sessions/${sessionId}/messages`);
    return response.data;
  },

  // Send message in session
  sendMessage: async (sessionId, message) => {
    const response = await api.post(`/sessions/${sessionId}/messages`, { message });
    return response.data;
  },

  // Get calendar events
  getCalendarEvents: async (startDate, endDate) => {
    const response = await api.get('/sessions/calendar', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  // Check teacher availability
  checkAvailability: async (teacherId, dateTime, duration) => {
    const response = await api.post('/sessions/check-availability', {
      teacherId,
      dateTime,
      duration
    });
    return response.data;
  },
};
