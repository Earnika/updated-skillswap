import { 
  UserPlus, Calendar, Star, MessageCircle, 
  CheckCircle, XCircle, Clock 
} from 'lucide-react';
import PropTypes from 'prop-types';

const ActivityItem = ({ activity }) => {
  const getActivityIcon = (type) => {
    const icons = {
      match: UserPlus,
      session_request: Calendar,
      review_received: Star,
      message: MessageCircle,
      session_completed: CheckCircle,
      session_cancelled: XCircle,
      default: Clock,
    };
    return icons[type] || icons.default;
  };

  const getActivityColor = (type) => {
    const colors = {
      match: 'bg-blue-100 text-blue-600',
      session_request: 'bg-purple-100 text-purple-600',
      review_received: 'bg-yellow-100 text-yellow-600',
      message: 'bg-green-100 text-green-600',
      session_completed: 'bg-green-100 text-green-600',
      session_cancelled: 'bg-red-100 text-red-600',
      default: 'bg-gray-100 text-gray-600',
    };
    return colors[type] || colors.default;
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const Icon = getActivityIcon(activity.type);
  const colorClass = getActivityColor(activity.type);

  return (
    <div className="flex items-start gap-3 py-3 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
      <div className={`p-2 rounded-full ${colorClass} flex-shrink-0`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 mb-1">
          {activity.message || activity.description}
        </p>
        <p className="text-xs text-gray-500">
          {formatTimeAgo(activity.createdAt || activity.timestamp)}
        </p>
      </div>
    </div>
  );
};

ActivityItem.propTypes = {
  activity: PropTypes.shape({
    type: PropTypes.string.isRequired,
    message: PropTypes.string,
    description: PropTypes.string,
    createdAt: PropTypes.string,
    timestamp: PropTypes.string,
  }).isRequired,
};

export default ActivityItem;
