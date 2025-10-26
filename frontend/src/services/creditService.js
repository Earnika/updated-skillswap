import api from './api';

export const creditService = {
  // Get current balance
  getBalance: async () => {
    const response = await api.get('/credits/balance');
    return response.data;
  },

  // Get transaction history
  getTransactionHistory: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/credits/transactions?${queryString}`);
    return response.data;
  },

  // Get credit statistics
  getCreditStats: async (period = 30) => {
    const response = await api.get(`/credits/stats?period=${period}`);
    return response.data;
  },

  // Earn credits
  earnCredits: async (amount, reason, sessionId = null) => {
    const response = await api.post('/credits/earn', { amount, reason, sessionId });
    return response.data;
  },

  // Spend credits
  spendCredits: async (amount, reason, sessionId = null) => {
    const response = await api.post('/credits/spend', { amount, reason, sessionId });
    return response.data;
  },

  // Refund credits
  refundCredits: async (amount, reason, sessionId = null) => {
    const response = await api.post('/credits/refund', { amount, reason, sessionId });
    return response.data;
  },
};
