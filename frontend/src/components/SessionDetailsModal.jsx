import { useState } from 'react';
import { X, Calendar, Clock, User, MessageSquare, Video, Edit, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const SessionDetailsModal = ({ session, isOpen, onClose, onReschedule, onCancel }) => {
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDateTime, setNewDateTime] = useState('');

  if (!isOpen || !session) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'long', 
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

  const handleReschedule = () => {
    if (newDateTime) {
      onReschedule(session._id, newDateTime);
      setShowReschedule(false);
      setNewDateTime('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="overflow-y-auto max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-8">
              <h2 className="text-2xl font-bold mb-4">Session Details</h2>
              <div className="flex items-center gap-4">
                <Link to={`/profile/${session.partner._id}`}>
                  <img
                    src={session.partner.avatar || 'https://via.placeholder.com/64'}
                    alt={session.partner.name}
                    className="w-16 h-16 rounded-full border-4 border-white"
                  />
                </Link>
                <div>
                  <Link 
                    to={`/profile/${session.partner._id}`}
                    className="text-xl font-semibold hover:text-indigo-100"
                  >
                    {session.partner.name}
                  </Link>
                  <p className="text-indigo-100">
                    {session.isTeacher ? 'Teaching you' : 'Learning from you'}: {session.skill}
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-8 space-y-6">
              {/* Date & Time */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <Calendar className="h-5 w-5" />
                    <span className="font-medium">Date</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatDate(session.dateTime)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 mb-2">
                    <Clock className="h-5 w-5" />
                    <span className="font-medium">Time & Duration</span>
                  </div>
                  <p className="text-lg font-semibold text-gray-900">
                    {formatTime(session.dateTime)} • {session.duration} min
                  </p>
                </div>
              </div>

              {/* Notes */}
              {session.notes && (
                <div>
                  <div className="flex items-center gap-2 text-gray-700 mb-2">
                    <MessageSquare className="h-5 w-5" />
                    <span className="font-medium">Notes</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{session.notes}</p>
                  </div>
                </div>
              )}

              {/* Meeting Link */}
              {session.meetingLink && session.status === 'accepted' && (
                <div>
                  <div className="flex items-center gap-2 text-gray-700 mb-2">
                    <Video className="h-5 w-5" />
                    <span className="font-medium">Meeting Link</span>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <a
                      href={session.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-700 hover:text-green-800 font-medium break-all"
                    >
                      {session.meetingLink}
                    </a>
                  </div>
                </div>
              )}

              {/* Reschedule Section */}
              {session.status === 'accepted' && !showReschedule && (
                <button
                  onClick={() => setShowReschedule(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                >
                  <Edit className="h-5 w-5" />
                  Reschedule Session
                </button>
              )}

              {showReschedule && (
                <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Select New Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={newDateTime}
                    onChange={(e) => setNewDateTime(e.target.value)}
                    className="input-field"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleReschedule}
                      className="flex-1 btn-primary text-sm"
                    >
                      Confirm Reschedule
                    </button>
                    <button
                      onClick={() => {
                        setShowReschedule(false);
                        setNewDateTime('');
                      }}
                      className="flex-1 btn-secondary text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Cancel Button */}
              {(session.status === 'pending' || session.status === 'accepted') && (
                <button
                  onClick={() => onCancel(session)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors font-medium"
                >
                  <XCircle className="h-5 w-5" />
                  Cancel Session
                </button>
              )}

              {/* Messages Section (Future Feature) */}
              <div className="border-t pt-6">
                <h3 className="font-semibold text-gray-900 mb-3">Messages</h3>
                <div className="bg-gray-50 rounded-lg p-8 text-center">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Chat feature coming soon!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionDetailsModal;
