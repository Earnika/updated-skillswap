import { Edit2, Trash2, Star, Award } from 'lucide-react';

const ProfileSkillCard = ({ skill, onEdit, onDelete, showActions = false, type = 'offered' }) => {
  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700';
      case 'advanced':
        return 'bg-purple-100 text-purple-700';
      case 'expert':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Programming': 'bg-indigo-100 text-indigo-700',
      'Design': 'bg-pink-100 text-pink-700',
      'Language': 'bg-green-100 text-green-700',
      'Music': 'bg-purple-100 text-purple-700',
      'Business': 'bg-blue-100 text-blue-700',
      'Fitness': 'bg-red-100 text-red-700',
      'Cooking': 'bg-yellow-100 text-yellow-700',
      'Other': 'bg-gray-100 text-gray-700',
    };
    return colors[category] || colors['Other'];
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">
            {skill.title || skill.name}
          </h3>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getCategoryColor(skill.category)}`}>
              {skill.category}
            </span>
            {type === 'offered' && skill.level && (
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getLevelColor(skill.level)}`}>
                {skill.level}
              </span>
            )}
          </div>
        </div>

        {showActions && (
          <div className="flex gap-2 ml-2">
            {onEdit && (
              <button
                onClick={() => onEdit(skill)}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                title="Edit skill"
              >
                <Edit2 className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(skill)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete skill"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {skill.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {skill.description}
        </p>
      )}

      {type === 'offered' && (
        <div className="flex items-center gap-4 text-sm text-gray-500">
          {skill.yearsOfExperience && (
            <div className="flex items-center gap-1">
              <Award className="h-4 w-4" />
              <span>{skill.yearsOfExperience} years</span>
            </div>
          )}
          {skill.rating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500 fill-current" />
              <span>{skill.rating.toFixed(1)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfileSkillCard;
