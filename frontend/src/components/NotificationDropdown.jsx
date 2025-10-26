import { forwardRef } from 'react';
import { 
  Calendar, CheckCircle, XCircle, Star, Users, 
  MessageCircle, Eye, Check, Trash2 
} from 'lucide-react';

const NotificationDropdown = forwardRef(({
  notifications,
  loading,
  onNotificationClick,
  onMarkAllRead,
  onClearAll,
  onClose
}, ref) => {

  const getNotificationIcon = (type) => {
    const icons = {
      session_request: Calendar,
      session_accepted: CheckCircle,
      session_declined: XCircle,
      session_cancelled: XCircle,
      session_reminder: Calendar,
      review_received: Star,
      match_found: Users,
      message_received: MessageCircle,
      profile_viewed: Eye,
    };
    return icons[type] || Calendar;
  };

  const getNotificationColor = (type) => {
    const colors = {
      session_request: 'bg-blue-100 text-blue-600',
      session_accepted: 'bg-green-100 text-green-600',
      session_declined: 'bg-red-100 text-red-600',
      session_cancelled: 'bg-red-100 text-red-600',
      session_reminder: 'bg-purple-100 text-purple-600',
      review_received: 'bg-yellow-100 text-yellow-600',
      match_found: 'bg-indigo-100 text-indigo-600',
      message_received: 'bg-pink-100 text-pink-600',
      profile_viewed: 'bg-gray-100 text-gray-600',
    };
    return colors[type] || 'bg-gray-100 text-gray-600';
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      ref={ref}
      className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 animate-scale-in"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="text-lg font-bold text-gray-900">Notifications</h3>
        <div className="flex gap-2">
          {notifications.some(n => !n.isRead) && (
            <button
              onClick={onMarkAllRead}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
            >
              <Check className="h-3 w-3" />
              Mark all read
            </button>
          )}
          {notifications.some(n => n.isRead) && (
            <button
              onClick={onClearAll}
              className="text-xs text-gray-600 hover:text-gray-700 font-medium flex items-center gap-1"
            >
              <Trash2 className="h-3 w-3" />
              Clear read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="text-sm text-gray-500 mt-2">Loading...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">No notifications</p>
            <p className="text-sm text-gray-400 mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              const colorClass = getNotificationColor(notification.type);

              return (
                <button
                  key={notification._id}
                  onClick={() => onNotificationClick(notification)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                    !notification.isRead ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    {/* Icon */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full ${colorClass} flex items-center justify-center`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold text-gray-900 ${
                          !notification.isRead ? 'font-bold' : ''
                        }`}>
                          {notification.title}
                        </p>
                        {!notification.isRead && (
                          <span className="flex-shrink-0 w-2 h-2 bg-indigo-600 rounded-full"></span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-3 border-t border-gray-200 text-center">
          <button
            onClick={onClose}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
});

NotificationDropdown.displayName = 'NotificationDropdown';

export default NotificationDropdown;
