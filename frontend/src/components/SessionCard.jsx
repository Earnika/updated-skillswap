import { Link } from 'react-router-dom';
import { 
  Calendar, Clock, Video, CheckCircle, XCircle, 
  AlertCircle, Star, MessageCircle 
} from 'lucide-react';

const SessionCard = ({ session, onAccept, onDecline, onCancel, onJoin, onReview }) => {
  const getStatusBadge = () => {
    const badges = {
      pending: { 
        color: 'bg-yellow-100 text-yellow-700 border-yellow-200', 
        icon: AlertCircle,
        text: 'Pending' 
      },
      accepted: { 
        color: 'bg-green-100 text-green-700 border-green-200', 
        icon: CheckCircle,
        text: 'Accepted' 
      },
      completed: { 
        color: 'bg-blue-100 text-blue-700 border-blue-200', 
        icon: CheckCircle,
        text: 'Completed' 
      },
      cancelled: { 
        color: 'bg-red-100 text-red-700 border-red-200', 
        icon: XCircle,
        text: 'Cancelled' 
      },
      declined: { 
        color: 'bg-gray-100 text-gray-700 border-gray-200', 
        icon: XCircle,
        text: 'Declined' 
      },
    };

    const badge = badges[session.status] || badges.pending;
    const Icon = badge.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
        <Icon className="h-3 w-3" />
        {badge.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit'
    });
  };

  const isUpcoming = () => {
    return new Date(session.dateTime) > new Date() && session.status === 'accepted';
  };

  const canJoinVideoCall = () => {
    if (session.status !== 'accepted') return false;
    
    const now = new Date();
    const scheduledTime = new Date(session.dateTime);
    const timeDiff = scheduledTime - now;
    const minutesDiff = timeDiff / (1000 * 60);
    
    // Allow joining 15 minutes before and up to session duration after scheduled time
    return minutesDiff <= 15 && minutesDiff >= -(session.duration || 60);
  };

  const getTimeUntilJoin = () => {
    const now = new Date();
    const scheduledTime = new Date(session.dateTime);
    const timeDiff = scheduledTime - now;
    const minutesDiff = Math.ceil(timeDiff / (1000 * 60));
    
    if (minutesDiff > 15) {
      return `Available in ${minutesDiff - 15} minutes`;
    }
    return null;
  };

  const canReview = () => {
    return session.status === 'completed' && !session.reviewed;
  };

  const renderActions = () => {
    // Pending request received
    if (session.status === 'pending' && session.type === 'received') {
      return (
        <div className="flex gap-2">
          <button
            onClick={() => onAccept(session)}
            className="flex-1 btn-primary text-sm py-2"
          >
            Accept
          </button>
          <button
            onClick={() => onDecline(session)}
            className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
          >
            Decline
          </button>
        </div>
      );
    }

    // Pending request sent
    if (session.status === 'pending' && session.type === 'sent') {
      return (
        <button
          onClick={() => onCancel(session)}
          className="w-full btn-secondary text-sm py-2"
        >
          Cancel Request
        </button>
      );
    }

    // Accepted session
    if (session.status === 'accepted') {
      const timeUntilJoin = getTimeUntilJoin();
      const canJoin = canJoinVideoCall();
      
      return (
        <div className="space-y-2">
          <div className="flex gap-2">
            {isUpcoming() && (
              <button
                onClick={() => onJoin(session)}
                disabled={!canJoin}
                className={`flex-1 px-4 py-2 rounded-lg transition-all text-sm font-medium flex items-center justify-center gap-2 ${
                  canJoin
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                title={!canJoin && timeUntilJoin ? timeUntilJoin : ''}
              >
                <Video className="h-4 w-4" />
                {canJoin ? 'Join Video Call' : 'Join Meeting'}
              </button>
            )}
            <button
              onClick={() => onCancel(session)}
              className="btn-secondary text-sm py-2 px-4"
            >
              Cancel
            </button>
          </div>
          {!canJoin && timeUntilJoin && isUpcoming() && (
            <div className="text-xs text-gray-500 text-center">
              {timeUntilJoin}
            </div>
          )}
        </div>
      );
    }

    // Completed session
    if (canReview()) {
      return (
        <button
          onClick={() => onReview?.(session)}
          className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2"
        >
          <Star className="h-4 w-4" />
          Leave Review
        </button>
      );
    }

    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${session.partner._id}`}>
            <img
              src={session.partner.avatar || 'https://via.placeholder.com/48'}
              alt={session.partner.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 hover:border-indigo-300 transition-colors"
            />
          </Link>
          <div>
            <Link 
              to={`/profile/${session.partner._id}`}
              className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
            >
              {session.partner.name}
            </Link>
            <p className="text-sm text-gray-500">
              {session.isTeacher ? 'Teaching you' : 'Learning from you'}
            </p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Skill */}
      <div className="mb-4">
        <div className="inline-flex items-center px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-medium">
          {session.skill}
        </div>
      </div>

      {/* Date and Time */}
      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(session.dateTime)}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Clock className="h-4 w-4" />
          <span>{formatTime(session.dateTime)} • {session.duration} minutes</span>
        </div>
      </div>

      {/* Notes */}
      {session.notes && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700 italic">"{session.notes}"</p>
        </div>
      )}

      {/* Credit Cost */}
      {session.creditCost && (
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-gray-600">Credit Cost:</span>
          <span className="font-semibold text-indigo-600">{session.creditCost} credits</span>
        </div>
      )}

      {/* Meeting Link */}
      {session.meetingLink && session.status === 'accepted' && (
        <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 text-sm text-green-700">
            <Video className="h-4 w-4" />
            <span className="font-medium">Meeting link available</span>
          </div>
        </div>
      )}

      {/* Cancel Reason */}
      {(session.status === 'cancelled' || session.status === 'declined') && session.cancelReason && (
        <div className="mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
          <p className="text-sm text-red-700">
            <span className="font-medium">Reason: </span>
            {session.cancelReason}
          </p>
        </div>
      )}

      {/* Actions */}
      {renderActions()}

      {/* View Details Link */}
      <button
        onClick={() => {/* Open details modal */}}
        className="w-full mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center justify-center gap-1"
      >
        <MessageCircle className="h-4 w-4" />
        View Details
      </button>
    </div>
  );
};

export default SessionCard;
