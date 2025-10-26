import api from './api';

export const settingsService = {
  // Get all settings
  getSettings: async () => {
    const response = await api.get('/settings');
    return response.data;
  },

  // Update account settings
  updateAccountSettings: async (data) => {
    const response = await api.put('/settings/account', data);
    return response.data;
  },

  // Update notification preferences
  updateNotificationPreferences: async (notifications) => {
    const response = await api.put('/settings/notifications', { notifications });
    return response.data;
  },

  // Update privacy settings
  updatePrivacySettings: async (privacy) => {
    const response = await api.put('/settings/privacy', { privacy });
    return response.data;
  },

  // Update language settings
  updateLanguageSettings: async (language) => {
    const response = await api.put('/settings/language', { language });
    return response.data;
  },

  // Delete account
  deleteAccount: async (password, confirmation) => {
    const response = await api.delete('/settings/account', {
      data: { password, confirmation }
    });
    return response.data;
  },
};
