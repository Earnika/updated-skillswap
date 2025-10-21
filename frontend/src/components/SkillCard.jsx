import { Link } from 'react-router-dom';
import { Clock, Star, MapPin } from 'lucide-react';

const SkillCard = ({ skill }) => {
  return (
    <Link to={`/skills/${skill._id}`} className="card hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{skill.title}</h3>
          <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded">
            {skill.category}
          </span>
        </div>
        <div className="flex items-center space-x-1 text-yellow-500">
          <Star className="h-4 w-4 fill-current" />
          <span className="text-sm font-medium text-gray-700">
            {skill.rating > 0 ? skill.rating.toFixed(1) : 'New'}
          </span>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{skill.description}</p>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>{skill.timePerSession} min</span>
          </div>
          {skill.provider?.location && (
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span>{skill.provider.location}</span>
            </div>
          )}
        </div>
        <span className="font-medium text-primary-600">{skill.level}</span>
      </div>

      {skill.provider && (
        <div className="mt-4 pt-4 border-t flex items-center space-x-2">
          <img
            src={skill.provider.avatar || 'https://via.placeholder.com/40'}
            alt={skill.provider.name}
            className="h-8 w-8 rounded-full"
          />
          <div>
            <p className="text-sm font-medium text-gray-900">{skill.provider.name}</p>
            <p className="text-xs text-gray-500">
              {skill.provider.reviewCount > 0
                ? `${skill.provider.reviewCount} reviews`
                : 'New provider'}
            </p>
          </div>
        </div>
      )}
    </Link>
  );
};

export default SkillCard;
