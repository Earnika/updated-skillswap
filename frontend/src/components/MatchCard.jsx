import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Zap, Eye, MessageCircle, Info, ThumbsDown, Sparkles } from 'lucide-react';

const MatchCard = ({ match, onViewDetails, onConnect, onDismiss }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await onConnect(match);
    } finally {
      setIsConnecting(false);
    }
  };

  // Calculate match score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-blue-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-gray-500';
  };

  // Calculate circular progress
  const getCircleProgress = (score) => {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    return { circumference, offset };
  };

  const { circumference, offset } = getCircleProgress(match.matchScore || 0);

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden group">
      <div className="p-6">
        {/* Header with Avatar and Match Score */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Link to={`/profile/${match.userId || match._id}`}>
              <img
                src={match.avatar || 'https://via.placeholder.com/64'}
                alt={match.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-100 group-hover:border-indigo-300 transition-colors"
              />
            </Link>
            <div>
              <Link 
                to={`/profile/${match.userId || match._id}`}
                className="font-bold text-gray-900 hover:text-indigo-600 transition-colors"
              >
                {match.name}
              </Link>
              {match.location && (
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                  <MapPin className="h-3 w-3" />
                  <span>{match.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* Circular Match Score */}
          <div className="relative flex items-center justify-center">
            <svg className="transform -rotate-90 w-16 h-16">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                className="text-gray-200"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className={`${getScoreColor(match.matchScore)} transition-all duration-500`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-lg font-bold ${getScoreColor(match.matchScore)}`}>
                {match.matchScore || 0}
              </span>
              <span className="text-xs text-gray-500">match</span>
            </div>
          </div>
        </div>

        {/* Match Explanation */}
        {match.matchExplanation && (
          <div className="mb-4 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-gray-700">{match.matchExplanation}</p>
                {match.confidenceScore && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${match.confidenceScore}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-600">{match.confidenceScore}% confidence</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ML Prediction Badge */}
        {match.mlPrediction && match.mlPrediction.successProbability > 0.7 && (
          <div className="mb-4 flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
            <Sparkles className="h-4 w-4 text-green-600" />
            <span className="text-sm text-green-700 font-medium">High success probability</span>
          </div>
        )}

        {/* Matched Skills */}
        {match.matchedSkills && match.matchedSkills.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium text-gray-700">Matched Skills</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {match.matchedSkills.slice(0, 3).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                >
                  {skill}
                </span>
              ))}
              {match.matchedSkills.length > 3 && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                  +{match.matchedSkills.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Skills They Offer */}
        {match.skillsOffered && match.skillsOffered.length > 0 && (
          <div className="mb-4">
            <span className="text-xs text-gray-500 uppercase tracking-wide">Can teach</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {match.skillsOffered.slice(0, 2).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Rating and Stats */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.floor(match.rating || 0)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
              />
            ))}
            <span className="text-sm text-gray-600 ml-1">
              {match.rating ? match.rating.toFixed(1) : 'New'}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            {match.sessionsCompleted || 0} sessions
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <button
              onClick={() => onViewDetails(match)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              <Eye className="h-4 w-4" />
              View Profile
            </button>
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MessageCircle className="h-4 w-4" />
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          </div>
          {onDismiss && (
            <button
              onClick={() => onDismiss(match)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <ThumbsDown className="h-4 w-4" />
              Not Interested
            </button>
          )}
        </div>
      </div>

      {/* Hover effect overlay */}
      <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
    </div>
  );
};

export default MatchCard;
