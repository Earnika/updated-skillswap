import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../components/NotificationContainer';
import { adminService } from '../../services/adminService';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  Shield, Users, Calendar, Coins, Star, Activity,
  Search, Filter, Download, Ban, Unlock, Trash2, UserCheck, UserX
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Stats state
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSessions: 0,
    completedSessions: 0,
    totalCredits: 0,
    avgRating: 0
  });

  // Users state
  const [users, setUsers] = useState([]);
  const [userFilters, setUserFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    isBlocked: undefined
  });
  const [usersPagination, setUsersPagination] = useState({});

  // Sessions state
  const [sessions, setSessions] = useState([]);
  const [sessionFilters, setSessionFilters] = useState({
    page: 1,
    limit: 10,
    status: ''
  });
  const [sessionsPagination, setSessionsPagination] = useState({});

  // Activity feed
  const [activities, setActivities] = useState([]);

  // Dialog states
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [blockReason, setBlockReason] = useState('');

  useEffect(() => {
    // Check if user is admin
    if (!user?.isAdmin) {
      addNotification('error', 'Access denied. Admin privileges required.');
      navigate('/dashboard');
      return;
    }

    loadData();
  }, [user]);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'sessions') {
      loadSessions();
    }
  }, [activeTab, userFilters, sessionFilters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, activityRes] = await Promise.all([
        adminService.getStats(),
        adminService.getActivityFeed(10)
      ]);

      setStats(statsRes.data);
      setActivities(activityRes.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
      addNotification('error', 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await adminService.getAllUsers(userFilters);
      setUsers(response.data);
      setUsersPagination(response.pagination);
    } catch (error) {
      console.error('Error loading users:', error);
      addNotification('error', 'Failed to load users');
    }
  };

  const loadSessions = async () => {
    try {
      const response = await adminService.getAllSessions(sessionFilters);
      setSessions(response.data);
      setSessionsPagination(response.pagination);
    } catch (error) {
      console.error('Error loading sessions:', error);
      addNotification('error', 'Failed to load sessions');
    }
  };

  const handleBlockUser = async () => {
    if (!selectedUser) return;

    try {
      await adminService.blockUser(selectedUser._id, blockReason);
      addNotification('success', 'User blocked successfully');
      setShowBlockDialog(false);
      setSelectedUser(null);
      setBlockReason('');
      loadUsers();
    } catch (error) {
      addNotification('error', error.response?.data?.message || 'Failed to block user');
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await adminService.unblockUser(userId);
      addNotification('success', 'User unblocked successfully');
      loadUsers();
    } catch (error) {
      addNotification('error', 'Failed to unblock user');
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      await adminService.deleteUser(selectedUser._id);
      addNotification('success', 'User deleted successfully');
      setShowDeleteDialog(false);
      setSelectedUser(null);
      loadUsers();
      loadData(); // Refresh stats
    } catch (error) {
      addNotification('error', error.response?.data?.message || 'Failed to delete user');
    }
  };

  const exportUsersToCSV = () => {
    const headers = ['Name', 'Email', 'Credits', 'Rating', 'Status', 'Created At'];
    const rows = users.map(u => [
      u.name,
      u.email,
      u.skillCredits,
      u.rating.toFixed(1),
      u.isBlocked ? 'Blocked' : 'Active',
      new Date(u.createdAt).toLocaleDateString()
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const exportSessionsToCSV = () => {
    const headers = ['Student', 'Teacher', 'Status', 'Date', 'Duration'];
    const rows = sessions.map(s => [
      s.student?.name || 'N/A',
      s.teacher?.name || 'N/A',
      s.status,
      new Date(s.dateTime).toLocaleDateString(),
      `${s.duration}h`
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sessions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'user_joined': return <Users className="h-5 w-5 text-blue-500" />;
      case 'session_created': return <Calendar className="h-5 w-5 text-green-500" />;
      case 'transaction': return <Coins className="h-5 w-5 text-yellow-500" />;
      default: return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getActivityText = (activity) => {
    switch (activity.type) {
      case 'user_joined':
        return `${activity.data.name} joined the platform`;
      case 'session_created':
        return `Session between ${activity.data.student?.name} and ${activity.data.teacher?.name}`;
      case 'transaction':
        return `${activity.data.user?.name} ${activity.data.type} ${Math.abs(activity.data.amount)} credits`;
      default:
        return 'Unknown activity';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3">
            <Shield className="h-10 w-10" />
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-indigo-100">Platform management and monitoring</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {['overview', 'users', 'sessions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalUsers}</p>
                  </div>
                  <Users className="h-12 w-12 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Sessions</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalSessions}</p>
                    <p className="text-xs text-gray-500 mt-1">{stats.completedSessions} completed</p>
                  </div>
                  <Calendar className="h-12 w-12 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Credits in Circulation</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalCredits}</p>
                  </div>
                  <Coins className="h-12 w-12 text-yellow-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Average Rating</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.avgRating.toFixed(1)}</p>
                  </div>
                  <Star className="h-12 w-12 text-orange-500" />
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Activity className="h-6 w-6 text-indigo-600" />
                Recent Activity
              </h2>
              <div className="space-y-3">
                {activities.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No recent activity</p>
                ) : (
                  activities.map((activity, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      {getActivityIcon(activity.type)}
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{getActivityText(activity)}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userFilters.search}
                      onChange={(e) => setUserFilters({ ...userFilters, search: e.target.value, page: 1 })}
                      className="input-field pl-10"
                    />
                  </div>
                  <select
                    value={userFilters.isBlocked || ''}
                    onChange={(e) => setUserFilters({ ...userFilters, isBlocked: e.target.value, page: 1 })}
                    className="input-field"
                  >
                    <option value="">All Status</option>
                    <option value="false">Active</option>
                    <option value="true">Blocked</option>
                  </select>
                </div>
                <button
                  onClick={exportUsersToCSV}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credits</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.avatar || 'https://via.placeholder.com/40'}
                              alt={u.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div>
                              <p className="font-medium text-gray-900">{u.name}</p>
                              {u.isAdmin && (
                                <span className="text-xs text-purple-600 font-semibold">Admin</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{u.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.skillCredits}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{u.rating.toFixed(1)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            u.isBlocked
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {u.isBlocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            {u.isBlocked ? (
                              <button
                                onClick={() => handleUnblockUser(u._id)}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                title="Unblock"
                              >
                                <Unlock className="h-4 w-4" />
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedUser(u);
                                  setShowBlockDialog(true);
                                }}
                                className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                                title="Block"
                                disabled={u.isAdmin}
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedUser(u);
                                setShowDeleteDialog(true);
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                              title="Delete"
                              disabled={u.isAdmin}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {usersPagination.pages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Page {usersPagination.page} of {usersPagination.pages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setUserFilters({ ...userFilters, page: userFilters.page - 1 })}
                      disabled={userFilters.page === 1}
                      className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setUserFilters({ ...userFilters, page: userFilters.page + 1 })}
                      disabled={userFilters.page === usersPagination.pages}
                      className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex gap-4 items-center justify-between">
                <select
                  value={sessionFilters.status}
                  onChange={(e) => setSessionFilters({ ...sessionFilters, status: e.target.value, page: 1 })}
                  className="input-field"
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button
                  onClick={exportSessionsToCSV}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </button>
              </div>
            </div>

            {/* Sessions Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sessions.map((s) => (
                      <tr key={s._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {s.student?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {s.teacher?.name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            s.status === 'completed' ? 'bg-green-100 text-green-800' :
                            s.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            s.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(s.dateTime).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {s.duration}h
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(s.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {sessionsPagination.pages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Page {sessionsPagination.page} of {sessionsPagination.pages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSessionFilters({ ...sessionFilters, page: sessionFilters.page - 1 })}
                      disabled={sessionFilters.page === 1}
                      className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setSessionFilters({ ...sessionFilters, page: sessionFilters.page + 1 })}
                      disabled={sessionFilters.page === sessionsPagination.pages}
                      className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Block User Dialog */}
      <ConfirmDialog
        isOpen={showBlockDialog}
        onClose={() => {
          setShowBlockDialog(false);
          setSelectedUser(null);
          setBlockReason('');
        }}
        onConfirm={handleBlockUser}
        title="Block User"
        message={
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to block <strong>{selectedUser?.name}</strong>?
              They will not be able to access the platform.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason (optional)
              </label>
              <textarea
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                className="input-field"
                rows="3"
                placeholder="Enter reason for blocking..."
              />
            </div>
          </div>
        }
        confirmText="Block User"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
      />

      {/* Delete User Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message={
          <div className="space-y-2">
            <p className="text-gray-600">
              Are you sure you want to permanently delete <strong>{selectedUser?.name}</strong>?
            </p>
            <p className="text-red-600 font-semibold">
              This action cannot be undone. All user data, sessions, and transactions will be deleted.
            </p>
          </div>
        }
        confirmText="Delete Permanently"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </div>
  );
};

export default AdminDashboard;
