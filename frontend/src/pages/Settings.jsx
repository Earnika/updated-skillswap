import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../components/NotificationContainer';
import { settingsService } from '../services/settingsService';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  Settings as SettingsIcon, User, Bell, Lock, Globe,
  Mail, Key, Eye, EyeOff, AlertTriangle, CheckCircle, Save, X
} from 'lucide-react';

const Settings = () => {
  const { user, logout } = useAuth();
  const { addNotification } = useNotification();
  const [activeTab, setActiveTab] = useState('account');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    email: '',
    emailVerified: false,
    preferences: {
      notifications: {
        email: {
          sessionRequests: true,
          sessionReminders: true,
          newMatches: true,
          reviewsReceived: true,
          platformUpdates: false
        },
        inApp: true
      },
      privacy: {
        profileVisibility: 'public',
        showLocation: true,
        allowSessionRequests: true
      },
      language: {
        preferred: 'en',
        timezone: 'UTC',
        dateFormat: 'MM/DD/YYYY'
      }
    }
  });

  // Account form state
  const [accountForm, setAccountForm] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Delete account state
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteForm, setDeleteForm] = useState({
    password: '',
    confirmation: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const response = await settingsService.getSettings();
      setSettings(response.data);
      setAccountForm(prev => ({ ...prev, email: response.data.email }));
    } catch (error) {
      console.error('Error loading settings:', error);
      addNotification('error', 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password change
    if (accountForm.newPassword) {
      if (accountForm.newPassword !== accountForm.confirmPassword) {
        addNotification('error', 'Passwords do not match');
        return;
      }
      if (!accountForm.currentPassword) {
        addNotification('error', 'Current password is required');
        return;
      }
    }

    setSaving(true);
    try {
      const data = {
        email: accountForm.email !== settings.email ? accountForm.email : undefined,
        currentPassword: accountForm.currentPassword || undefined,
        newPassword: accountForm.newPassword || undefined
      };

      await settingsService.updateAccountSettings(data);
      addNotification('success', 'Account settings updated successfully');
      
      // Reset password fields
      setAccountForm(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
      
      setIsDirty(false);
      loadSettings();
    } catch (error) {
      addNotification('error', error.response?.data?.message || 'Failed to update account settings');
    } finally {
      setSaving(false);
    }
  };

  const handleNotificationSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateNotificationPreferences(settings.preferences.notifications);
      addNotification('success', 'Notification preferences updated successfully');
      setIsDirty(false);
    } catch (error) {
      addNotification('error', 'Failed to update notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const handlePrivacySubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updatePrivacySettings(settings.preferences.privacy);
      addNotification('success', 'Privacy settings updated successfully');
      setIsDirty(false);
    } catch (error) {
      addNotification('error', 'Failed to update privacy settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLanguageSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateLanguageSettings(settings.preferences.language);
      addNotification('success', 'Language settings updated successfully');
      setIsDirty(false);
    } catch (error) {
      addNotification('error', 'Failed to update language settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteForm.confirmation !== 'DELETE') {
      addNotification('error', 'Please type DELETE to confirm');
      return;
    }

    try {
      await settingsService.deleteAccount(deleteForm.password, deleteForm.confirmation);
      addNotification('success', 'Account deleted successfully');
      logout();
    } catch (error) {
      addNotification('error', error.response?.data?.message || 'Failed to delete account');
    }
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'language', label: 'Language & Region', icon: Globe }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-indigo-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
              <p className="text-gray-600">Manage your account preferences</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Tabs */}
          <div className="md:w-64 flex-shrink-0">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-indigo-50 text-indigo-700 font-medium'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            <div className="bg-white rounded-lg shadow-md">
              {/* Account Settings Tab */}
              {activeTab === 'account' && (
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>
                  
                  <form onSubmit={handleAccountSubmit} className="space-y-6">
                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="email"
                          value={accountForm.email}
                          onChange={(e) => {
                            setAccountForm({ ...accountForm, email: e.target.value });
                            setIsDirty(true);
                          }}
                          className="input-field pl-10"
                          required
                        />
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {settings.emailVerified ? (
                          <span className="flex items-center gap-1 text-sm text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-sm text-yellow-600">
                            <AlertTriangle className="h-4 w-4" />
                            Not verified
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Change Password */}
                    <div className="border-t pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Current Password
                          </label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                              type="password"
                              value={accountForm.currentPassword}
                              onChange={(e) => {
                                setAccountForm({ ...accountForm, currentPassword: e.target.value });
                                setIsDirty(true);
                              }}
                              className="input-field pl-10"
                              placeholder="Enter current password"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            New Password
                          </label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                              type="password"
                              value={accountForm.newPassword}
                              onChange={(e) => {
                                setAccountForm({ ...accountForm, newPassword: e.target.value });
                                setIsDirty(true);
                              }}
                              className="input-field pl-10"
                              placeholder="Enter new password"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                              type="password"
                              value={accountForm.confirmPassword}
                              onChange={(e) => {
                                setAccountForm({ ...accountForm, confirmPassword: e.target.value });
                                setIsDirty(true);
                              }}
                              className="input-field pl-10"
                              placeholder="Confirm new password"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-6 border-t">
                      <button
                        type="button"
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-red-600 hover:text-red-700 font-medium text-sm"
                      >
                        Delete Account
                      </button>
                      
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setAccountForm({ email: settings.email, currentPassword: '', newPassword: '', confirmPassword: '' });
                            setIsDirty(false);
                          }}
                          className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                          disabled={!isDirty}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving || !isDirty}
                          className="btn-primary flex items-center gap-2"
                        >
                          <Save className="h-4 w-4" />
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Notification Preferences</h2>
                  
                  <form onSubmit={handleNotificationSubmit} className="space-y-6">
                    {/* Email Notifications */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Notifications</h3>
                      <div className="space-y-3">
                        {Object.entries(settings.preferences.notifications.email).map(([key, value]) => (
                          <label key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                            <span className="text-gray-700">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </span>
                            <input
                              type="checkbox"
                              checked={value}
                              onChange={(e) => {
                                setSettings({
                                  ...settings,
                                  preferences: {
                                    ...settings.preferences,
                                    notifications: {
                                      ...settings.preferences.notifications,
                                      email: {
                                        ...settings.preferences.notifications.email,
                                        [key]: e.target.checked
                                      }
                                    }
                                  }
                                });
                                setIsDirty(true);
                              }}
                              className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* In-App Notifications */}
                    <div className="border-t pt-6">
                      <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                        <div>
                          <span className="text-gray-900 font-medium">In-App Notifications</span>
                          <p className="text-sm text-gray-500">Show notifications while using the platform</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.preferences.notifications.inApp}
                          onChange={(e) => {
                            setSettings({
                              ...settings,
                              preferences: {
                                ...settings.preferences,
                                notifications: {
                                  ...settings.preferences.notifications,
                                  inApp: e.target.checked
                                }
                              }
                            });
                            setIsDirty(true);
                          }}
                          className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                        />
                      </label>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-6 border-t">
                      <button
                        type="button"
                        onClick={() => {
                          loadSettings();
                          setIsDirty(false);
                        }}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={!isDirty}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || !isDirty}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Privacy Settings</h2>
                  
                  <form onSubmit={handlePrivacySubmit} className="space-y-6">
                    {/* Profile Visibility */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Profile Visibility
                      </label>
                      <select
                        value={settings.preferences.privacy.profileVisibility}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              privacy: {
                                ...settings.preferences.privacy,
                                profileVisibility: e.target.value
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="input-field"
                      >
                        <option value="public">Public - Anyone can view</option>
                        <option value="connections">Connections Only</option>
                        <option value="private">Private - Only me</option>
                      </select>
                    </div>

                    {/* Show Location */}
                    <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                      <div>
                        <span className="text-gray-900 font-medium">Show Location</span>
                        <p className="text-sm text-gray-500">Display your location on your profile</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.preferences.privacy.showLocation}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              privacy: {
                                ...settings.preferences.privacy,
                                showLocation: e.target.checked
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                      />
                    </label>

                    {/* Allow Session Requests */}
                    <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                      <div>
                        <span className="text-gray-900 font-medium">Allow Session Requests</span>
                        <p className="text-sm text-gray-500">Let others request sessions with you</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.preferences.privacy.allowSessionRequests}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              privacy: {
                                ...settings.preferences.privacy,
                                allowSessionRequests: e.target.checked
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                      />
                    </label>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-6 border-t">
                      <button
                        type="button"
                        onClick={() => {
                          loadSettings();
                          setIsDirty(false);
                        }}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={!isDirty}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || !isDirty}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Language & Region Tab */}
              {activeTab === 'language' && (
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Language & Region</h2>
                  
                  <form onSubmit={handleLanguageSubmit} className="space-y-6">
                    {/* Preferred Language */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preferred Language
                      </label>
                      <select
                        value={settings.preferences.language.preferred}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              language: {
                                ...settings.preferences.language,
                                preferred: e.target.value
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="input-field"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="zh">Chinese</option>
                        <option value="ja">Japanese</option>
                      </select>
                    </div>

                    {/* Timezone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timezone
                      </label>
                      <select
                        value={settings.preferences.language.timezone}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              language: {
                                ...settings.preferences.language,
                                timezone: e.target.value
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="input-field"
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">Eastern Time (ET)</option>
                        <option value="America/Chicago">Central Time (CT)</option>
                        <option value="America/Denver">Mountain Time (MT)</option>
                        <option value="America/Los_Angeles">Pacific Time (PT)</option>
                        <option value="Europe/London">London (GMT)</option>
                        <option value="Europe/Paris">Paris (CET)</option>
                        <option value="Asia/Tokyo">Tokyo (JST)</option>
                        <option value="Asia/Shanghai">Shanghai (CST)</option>
                        <option value="Asia/Kolkata">India (IST)</option>
                      </select>
                    </div>

                    {/* Date Format */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date Format
                      </label>
                      <select
                        value={settings.preferences.language.dateFormat}
                        onChange={(e) => {
                          setSettings({
                            ...settings,
                            preferences: {
                              ...settings.preferences,
                              language: {
                                ...settings.preferences.language,
                                dateFormat: e.target.value
                              }
                            }
                          });
                          setIsDirty(true);
                        }}
                        className="input-field"
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2024)</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2024)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (2024-12-31)</option>
                      </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-6 border-t">
                      <button
                        type="button"
                        onClick={() => {
                          loadSettings();
                          setIsDirty(false);
                        }}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        disabled={!isDirty}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving || !isDirty}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeleteForm({ password: '', confirmation: '' });
        }}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message={
          <div className="space-y-4">
            <p className="text-gray-600">
              This action cannot be undone. All your data, including sessions, reviews, and credits will be permanently deleted.
            </p>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your password
              </label>
              <input
                type="password"
                value={deleteForm.password}
                onChange={(e) => setDeleteForm({ ...deleteForm, password: e.target.value })}
                className="input-field"
                placeholder="Password"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type <span className="font-bold">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={deleteForm.confirmation}
                onChange={(e) => setDeleteForm({ ...deleteForm, confirmation: e.target.value })}
                className="input-field"
                placeholder="DELETE"
              />
            </div>
          </div>
        }
        confirmText="Delete Account"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default Settings;
