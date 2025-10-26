import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  X, MapPin, Star, Calendar, Award, Zap, MessageCircle, 
  CheckCircle, TrendingUp, Clock 
} from 'lucide-react';
import { matchService } from '../services/matchService';

const MatchDetailsModal = ({ match, isOpen, onClose, onConnect }) => {
  const [matchDetails, setMatchDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (isOpen && match) {
      loadMatchDetails();
    }
  }, [isOpen, match]);

  const loadMatchDetails = async () => {
    setLoading(true);
    try {
      const response = await matchService.getMatchDetails(match.userId || match._id);
      setMatchDetails(response.data);
    } catch (err) {
      console.error('Failed to load match details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    setConnecting(true);
    try {
      await onConnect(match);
      onClose();
    } finally {
      setConnecting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden animate-slide-up">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>

          {/* Content */}
          <div className="overflow-y-auto max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-8">
              <div className="flex items-start gap-6">
                <img
                  src={match.avatar || 'https://via.placeholder.com/100'}
                  alt={match.name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-xl"
                />
                <div className="flex-1">
                  <h2 className="text-3xl font-bold mb-2">{match.name}</h2>
                  {match.location && (
                    <div className="flex items-center gap-2 text-indigo-100 mb-3">
                      <MapPin className="h-4 w-4" />
                      <span>{match.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-current text-yellow-300" />
                      <span className="font-semibold">
                        {match.rating ? match.rating.toFixed(1) : 'New'}
                      </span>
                      <span className="text-indigo-100 text-sm">
                        ({match.reviewCount || 0} reviews)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
                      <TrendingUp className="h-4 w-4" />
                      <span className="font-semibold">{match.matchScore}% Match</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-8 space-y-6">
              {/* Why They're a Good Match */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Why You're a Great Match
                </h3>
                <div className="space-y-2">
                  {match.matchedSkills && match.matchedSkills.length > 0 && (
                    <div className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-medium text-gray-900">Mutual Skills: </span>
                        <span className="text-gray-700">
                          You both can teach and learn{' '}
                          <span className="font-semibold text-indigo-600">
                            {match.matchedSkills.join(', ')}
                          </span>
                        </span>
                      </div>
                    </div>
                  )}
                  {matchDetails?.compatibilityReasons?.map((reason, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{reason}</span>
                    </div>
                  ))}
                  {(!matchDetails?.compatibilityReasons || matchDetails.compatibilityReasons.length === 0) && (
                    <>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">Similar interests and learning goals</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">Complementary skill sets for exchange</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* About */}
              {match.bio && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">About</h3>
                  <p className="text-gray-700 leading-relaxed">{match.bio}</p>
                </div>
              )}

              {/* Skills They Can Teach */}
              {match.skillsOffered && match.skillsOffered.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Skills They Can Teach</h3>
                  <div className="flex flex-wrap gap-2">
                    {match.skillsOffered.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills They Want to Learn */}
              {match.skillsWanted && match.skillsWanted.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3">Skills They Want to Learn</h3>
                  <div className="flex flex-wrap gap-2">
                    {match.skillsWanted.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-green-50 text-green-700 border border-green-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {match.sessionsCompleted || 0}
                  </div>
                  <div className="text-sm text-gray-600">Sessions</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {match.timeCredits || 0}
                  </div>
                  <div className="text-sm text-gray-600">Credits</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-indigo-600">
                    {match.responseTime || '< 24h'}
                  </div>
                  <div className="text-sm text-gray-600">Response</div>
                </div>
              </div>

              {/* Availability Preview */}
              {matchDetails?.availabilityPreview && (
                <div>
                  <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-indigo-600" />
                    Typical Availability
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {matchDetails.availabilityPreview.map((slot, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700"
                      >
                        {slot}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-6 bg-gray-50">
              <div className="flex gap-3">
                <Link
                  to={`/profile/${match.userId || match._id}`}
                  className="flex-1 btn-secondary text-center"
                  onClick={onClose}
                >
                  View Full Profile
                </Link>
                <button
                  onClick={handleConnect}
                  disabled={connecting}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  {connecting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4" />
                      Send Session Request
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchDetailsModal;
