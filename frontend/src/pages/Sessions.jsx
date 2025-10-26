import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionService } from '../services/sessionService';
import SessionCard from '../components/SessionCard';
import SessionDetailsModal from '../components/SessionDetailsModal';
import ReviewModal from '../components/ReviewModal';
import ConfirmDialog from '../components/ConfirmDialog';
import SkeletonLoader from '../components/SkeletonLoader';
import { useNotification } from '../components/NotificationContainer';
import { 
  Calendar, Clock, XCircle, CheckCircle, Filter, 
  Search, CalendarDays, Loader 
} from 'lucide-react';

const TABS = [
  { id: 'upcoming', label: 'Upcoming', icon: Calendar },
  { id: 'pending', label: 'Pending Requests', icon: Clock },
  { id: 'past', label: 'Past Sessions', icon: CheckCircle },
  { id: 'cancelled', label: 'Cancelled', icon: XCircle },
];

const Sessions = () => {
  const navigate = useNavigate();
  const notify = useNotification();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [sessionToReview, setSessionToReview] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCalendarView, setShowCalendarView] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    search: '',
    skill: '',
    partner: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    loadSessions();
  }, [activeTab]);

  const loadSessions = async () => {
    setLoading(true);
    try {
      let response;
      switch (activeTab) {
        case 'upcoming':
          response = await sessionService.getUpcomingSessions();
          break;
        case 'pending':
          response = await sessionService.getPendingRequests();
          break;
        case 'past':
          response = await sessionService.getPastSessions();
          break;
        case 'cancelled':
          response = await sessionService.getCancelledSessions();
          break;
        default:
          response = await sessionService.getSessions();
      }
      setSessions(response.data || []);
    } catch (err) {
      notify.error('Failed to load sessions');
      setSessions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = (session) => {
    setSelectedSession(session);
    setConfirmAction({
      type: 'accept',
      title: 'Accept Session Request',
      message: `Accept session request from ${session.partner.name} for ${session.skill}?`,
      confirmText: 'Accept',
      onConfirm: async () => {
        try {
          await sessionService.acceptSession(session._id);
          notify.success('Session request accepted!');
          loadSessions();
        } catch (err) {
          notify.error('Failed to accept session');
        }
      }
    });
    setShowConfirmDialog(true);
  };

  const handleDecline = (session) => {
    setSelectedSession(session);
    setConfirmAction({
      type: 'decline',
      title: 'Decline Session Request',
      message: `Decline session request from ${session.partner.name}?`,
      confirmText: 'Decline',
      showReasonInput: true,
      onConfirm: async () => {
        try {
          await sessionService.declineSession(session._id, cancelReason);
          notify.success('Session request declined');
          loadSessions();
          setCancelReason('');
        } catch (err) {
          notify.error('Failed to decline session');
        }
      }
    });
    setShowConfirmDialog(true);
  };

  const handleCancel = (session) => {
    setSelectedSession(session);
    setConfirmAction({
      type: 'cancel',
      title: 'Cancel Session',
      message: `Are you sure you want to cancel this session with ${session.partner.name}?`,
      confirmText: 'Cancel Session',
      showReasonInput: true,
      onConfirm: async () => {
        try {
          await sessionService.cancelSession(session._id, cancelReason);
          notify.success('Session cancelled');
          loadSessions();
          setCancelReason('');
        } catch (err) {
          notify.error('Failed to cancel session');
        }
      }
    });
    setShowConfirmDialog(true);
  };

  const handleJoin = (session) => {
    // Navigate to video room
    navigate(`/video-room/${session._id}`);
  };

  const handleReview = (session) => {
    setSessionToReview(session);
    setShowReviewModal(true);
  };

  const handleReschedule = async (sessionId, newDateTime) => {
    try {
      await sessionService.rescheduleSession(sessionId, newDateTime);
      notify.success('Session rescheduled successfully!');
      setShowDetailsModal(false);
      loadSessions();
    } catch (err) {
      notify.error('Failed to reschedule session');
    }
  };

  const filteredSessions = sessions.filter(session => {
    if (filters.search && !session.skill.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.partner && !session.partner.name.toLowerCase().includes(filters.partner.toLowerCase())) {
      return false;
    }
    return true;
  });

  const getEmptyMessage = () => {
    switch (activeTab) {
      case 'upcoming':
        return 'No upcoming sessions. Request a session to get started!';
      case 'pending':
        return 'No pending requests at the moment.';
      case 'past':
        return 'No past sessions yet.';
      case 'cancelled':
        return 'No cancelled sessions.';
      default:
        return 'No sessions found.';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Sessions</h1>
              <p className="text-indigo-100 text-lg">
                Manage your skill exchange sessions
              </p>
            </div>
            <button
              onClick={() => setShowCalendarView(!showCalendarView)}
              className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
            >
              <CalendarDays className="h-5 w-5" />
              <span className="hidden sm:inline">
                {showCalendarView ? 'List View' : 'Calendar View'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6 overflow-x-auto">
          <div className="flex border-b">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-b-2 border-indigo-600 text-indigo-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {tab.label}
                  {tab.id === 'pending' && sessions.length > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {sessions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by skill..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Filter by partner name..."
                value={filters.partner}
                onChange={(e) => setFilters({ ...filters, partner: e.target.value })}
                className="input-field"
              />
            </div>
            <button
              onClick={() => setFilters({ search: '', skill: '', partner: '', startDate: '', endDate: '' })}
              className="btn-secondary whitespace-nowrap"
            >
              <Filter className="h-4 w-4 inline mr-2" />
              Reset
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonLoader type="card" count={6} />
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredSessions.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Sessions Found</h3>
            <p className="text-gray-600 mb-6">{getEmptyMessage()}</p>
          </div>
        )}

        {/* Sessions Grid */}
        {!loading && filteredSessions.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => (
              <SessionCard
                key={session._id}
                session={session}
                onAccept={handleAccept}
                onDecline={handleDecline}
                onCancel={handleCancel}
                onJoin={handleJoin}
                onReview={handleReview}
              />
            ))}
          </div>
        )}
      </div>

      {/* Session Details Modal */}
      <SessionDetailsModal
        session={selectedSession}
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        onReschedule={handleReschedule}
        onCancel={handleCancel}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        session={sessionToReview}
        onSuccess={loadSessions}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => {
          setShowConfirmDialog(false);
          setCancelReason('');
        }}
        onConfirm={confirmAction?.onConfirm}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmText={confirmAction?.confirmText}
        type={confirmAction?.type === 'accept' ? 'info' : 'danger'}
        showReasonInput={confirmAction?.showReasonInput}
        reason={cancelReason}
        onReasonChange={setCancelReason}
      />
    </div>
  );
};

export default Sessions;
