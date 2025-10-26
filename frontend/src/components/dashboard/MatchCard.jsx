import { Star, MessageCircle, UserPlus } from 'lucide-react';
import PropTypes from 'prop-types';

const MatchCard = ({ match, onConnect, compact = false }) => {
  const matchScore = match.matchScore || match.score || 0;
  const matchedSkills = match.matchedSkills || match.skills || [];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    return 'text-orange-600 bg-orange-100';
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-start gap-4 mb-4">
        {/* Avatar */}
        <div className="relative">
          <img
            src={match.user?.avatar || match.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(match.user?.name || match.name || 'User')}&background=6366f1&color=fff`}
            alt={match.user?.name || match.name}
            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
          />
          <div className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-xs font-bold ${getScoreColor(matchScore)}`}>
            {matchScore}%
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm mb-1 truncate">
            {match.user?.name || match.name || 'User'}
          </h3>
          <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
            <Star className="h-3 w-3 text-yellow-400 fill-current" />
            <span className="font-medium">{match.user?.rating || match.rating || '5.0'}</span>
            <span className="text-gray-400">•</span>
            <span>{match.user?.sessionsCount || match.sessionsCount || 0} sessions</span>
          </div>
        </div>
      </div>

      {/* Matched Skills */}
      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-2">Matched Skills:</p>
        <div className="flex flex-wrap gap-1">
          {matchedSkills.slice(0, 3).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full font-medium"
            >
              {typeof skill === 'string' ? skill : skill.name}
            </span>
          ))}
          {matchedSkills.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
              +{matchedSkills.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => onConnect?.(match)}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <UserPlus className="h-4 w-4" />
          Connect
        </button>
        <button
          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          title="Send Message"
        >
          <MessageCircle className="h-4 w-4 text-gray-600" />
        </button>
      </div>
    </div>
  );
};

MatchCard.propTypes = {
  match: PropTypes.shape({
    user: PropTypes.object,
    name: PropTypes.string,
    avatar: PropTypes.string,
    rating: PropTypes.number,
    sessionsCount: PropTypes.number,
    matchScore: PropTypes.number,
    score: PropTypes.number,
    matchedSkills: PropTypes.array,
    skills: PropTypes.array,
  }).isRequired,
  onConnect: PropTypes.func,
  compact: PropTypes.bool,
};

export default MatchCard;
