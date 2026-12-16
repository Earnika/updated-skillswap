import api from './api';

export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    const { token, accessToken, user } = response.data.data;
    if (token || accessToken) {
      localStorage.setItem('token', token || accessToken);
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const { token, accessToken, user } = response.data.data;
    if (token || accessToken) {
      localStorage.setItem('token', token || accessToken);
      localStorage.setItem('user', JSON.stringify(user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put('/auth/profile', profileData);
    localStorage.setItem('user', JSON.stringify(response.data.data));
    return response.data;
  },
};
