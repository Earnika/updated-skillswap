import { Calendar, Clock, Video, X } from 'lucide-react';
import PropTypes from 'prop-types';

const SessionCard = ({ session, onJoin, onCancel, compact = false }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const isUpcoming = new Date(session.scheduledTime) > new Date();

  return (
    <div className={`bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className={`font-semibold text-gray-900 ${compact ? 'text-sm' : 'text-base'} mb-1`}>
            {session.skill?.name || session.skillName || 'Skill Session'}
          </h3>
          <p className="text-sm text-gray-600">
            with <span className="font-medium">{session.partner?.name || session.partnerName || 'Partner'}</span>
          </p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
          {session.status}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="h-4 w-4 mr-2 text-gray-400" />
          {formatDate(session.scheduledTime)}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Clock className="h-4 w-4 mr-2 text-gray-400" />
          {formatTime(session.scheduledTime)} ({session.duration || 60} min)
        </div>
      </div>

      {isUpcoming && session.status === 'scheduled' && (
        <div className="flex gap-2">
          <button
            onClick={() => onJoin?.(session)}
            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
          >
            <Video className="h-4 w-4" />
            Join Meeting
          </button>
          <button
            onClick={() => onCancel?.(session)}
            className="p-2 border border-gray-300 rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors"
            title="Cancel Session"
          >
            <X className="h-4 w-4 text-gray-600 hover:text-red-600" />
          </button>
        </div>
      )}
    </div>
  );
};

SessionCard.propTypes = {
  session: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    skill: PropTypes.object,
    skillName: PropTypes.string,
    partner: PropTypes.object,
    partnerName: PropTypes.string,
    scheduledTime: PropTypes.string.isRequired,
    duration: PropTypes.number,
    status: PropTypes.string.isRequired,
  }).isRequired,
  onJoin: PropTypes.func,
  onCancel: PropTypes.func,
  compact: PropTypes.bool,
};

export default SessionCard;
