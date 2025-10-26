import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Clock, User } from 'lucide-react';
import LazyImage from './LazyImage';

/**
 * Memoized Skill Card component to prevent unnecessary re-renders
 * Only re-renders when props change
 */
const MemoizedSkillCard = memo(({ skill }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/skills/${skill._id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden"
    >
      <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl">{getCategoryIcon(skill.category)}</span>
        </div>
      </div>
      
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-semibold text-gray-900 flex-1">
            {skill.title}
          </h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
            {skill.category}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {skill.description}
        </p>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{skill.timePerSession} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span>{skill.rating?.toFixed(1) || '0.0'}</span>
          </div>
        </div>

        {skill.provider && (
          <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
            <LazyImage
              src={skill.provider.avatar || 'https://via.placeholder.com/40'}
              alt={skill.provider.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {skill.provider.name}
              </p>
              <p className="text-xs text-gray-500">
                {skill.provider.location || 'Location not specified'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function - only re-render if skill ID or rating changes
  return (
    prevProps.skill._id === nextProps.skill._id &&
    prevProps.skill.rating === nextProps.skill.rating
  );
});

// Helper function to get category icon
const getCategoryIcon = (category) => {
  const icons = {
    Programming: '💻',
    Design: '🎨',
    Writing: '✍️',
    Music: '🎵',
    Language: '🗣️',
    Cooking: '🍳',
    Fitness: '💪',
    Photography: '📷',
    Marketing: '📊',
    Business: '💼',
    Crafts: '🎭',
    Other: '📚',
  };
  return icons[category] || '📚';
};

MemoizedSkillCard.displayName = 'MemoizedSkillCard';

export default MemoizedSkillCard;
