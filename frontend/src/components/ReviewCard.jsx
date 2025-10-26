import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import StarRating from './StarRating';

const ReviewCard = ({ review }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const PREVIEW_LENGTH = 150;

  const shouldTruncate = review.comment && review.comment.length > PREVIEW_LENGTH;
  const displayComment = shouldTruncate && !isExpanded
    ? review.comment.slice(0, PREVIEW_LENGTH) + '...'
    : review.comment;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getTagColor = (tag) => {
    const colors = {
      helpful: 'bg-blue-100 text-blue-700',
      patient: 'bg-green-100 text-green-700',
      knowledgeable: 'bg-purple-100 text-purple-700',
      clear: 'bg-indigo-100 text-indigo-700',
      engaging: 'bg-pink-100 text-pink-700',
      prepared: 'bg-yellow-100 text-yellow-700',
      flexible: 'bg-teal-100 text-teal-700',
      responsive: 'bg-orange-100 text-orange-700',
    };
    return colors[tag] || 'bg-gray-100 text-gray-700';
  };

  const getTagLabel = (tag) => {
    const labels = {
      helpful: 'Helpful',
      patient: 'Patient',
      knowledgeable: 'Knowledgeable',
      clear: 'Clear Communicator',
      engaging: 'Engaging',
      prepared: 'Well Prepared',
      flexible: 'Flexible',
      responsive: 'Responsive',
    };
    return labels[tag] || tag;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${review.reviewer._id}`}>
            <img
              src={review.reviewer.avatar || 'https://via.placeholder.com/48'}
              alt={review.reviewer.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 hover:border-indigo-300 transition-colors"
            />
          </Link>
          <div>
            <Link 
              to={`/profile/${review.reviewer._id}`}
              className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
            >
              {review.reviewer.name}
            </Link>
            <p className="text-sm text-gray-500">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <StarRating rating={review.rating} size="sm" />
      </div>

      {/* Tags */}
      {review.tags && review.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {review.tags.map((tag, index) => (
            <span
              key={index}
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getTagColor(tag)}`}
            >
              {getTagLabel(tag)}
            </span>
          ))}
        </div>
      )}

      {/* Comment */}
      {review.comment && (
        <div className="mb-3">
          <p className={`text-gray-700 leading-relaxed transition-all duration-300 ${
            isExpanded ? 'animate-fade-in' : ''
          }`}>
            {displayComment}
          </p>
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
            >
              {isExpanded ? (
                <>
                  Show less
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Read more
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Session Info */}
      {review.session && (
        <div className="pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Session: <span className="font-medium text-gray-700">{review.session.skill}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
