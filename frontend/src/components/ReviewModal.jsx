import { useState } from 'react';
import { X, Send, Check } from 'lucide-react';
import StarRating from './StarRating';
import { reviewService } from '../services/reviewService';
import { useNotification } from './NotificationContainer';

const PREDEFINED_TAGS = [
  { id: 'helpful', label: 'Helpful', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { id: 'patient', label: 'Patient', color: 'bg-green-100 text-green-700 border-green-300' },
  { id: 'knowledgeable', label: 'Knowledgeable', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { id: 'clear', label: 'Clear Communicator', color: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
  { id: 'engaging', label: 'Engaging', color: 'bg-pink-100 text-pink-700 border-pink-300' },
  { id: 'prepared', label: 'Well Prepared', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { id: 'flexible', label: 'Flexible', color: 'bg-teal-100 text-teal-700 border-teal-300' },
  { id: 'responsive', label: 'Responsive', color: 'bg-orange-100 text-orange-700 border-orange-300' },
];

const MAX_COMMENT_LENGTH = 500;

const ReviewModal = ({ isOpen, onClose, session, onSuccess }) => {
  const notify = useNotification();
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');

  if (!isOpen || !session) return null;

  const handleTagToggle = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      notify.error('Please select a rating');
      return;
    }

    setLoading(true);

    try {
      const reviewData = {
        rating,
        tags: selectedTags,
        comment: comment.trim(),
      };

      await reviewService.submitReview(session._id, reviewData);
      
      notify.success('Review submitted successfully!');
      onSuccess?.();
      onClose();
      
      // Reset form
      setRating(0);
      setSelectedTags([]);
      setComment('');
    } catch (err) {
      notify.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  const remainingChars = MAX_COMMENT_LENGTH - comment.length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full animate-scale-in">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>

          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
            <h2 className="text-2xl font-bold mb-2">Leave a Review</h2>
            <p className="text-indigo-100">
              How was your session with {session.partner?.name}?
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Session Details */}
            <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-4">
              <img
                src={session.partner?.avatar || 'https://via.placeholder.com/48'}
                alt={session.partner?.name}
                className="w-12 h-12 rounded-full border-2 border-gray-200"
              />
              <div>
                <p className="font-semibold text-gray-900">{session.partner?.name}</p>
                <p className="text-sm text-gray-600">{session.skill}</p>
                <p className="text-xs text-gray-500">
                  {new Date(session.dateTime).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Star Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Overall Rating *
              </label>
              <div className="flex items-center gap-4">
                <StarRating
                  rating={rating}
                  onRatingChange={setRating}
                  size="xl"
                  interactive={true}
                />
                {rating > 0 && (
                  <span className="text-lg font-semibold text-gray-900 animate-fade-in">
                    {rating} {rating === 1 ? 'star' : 'stars'}
                  </span>
                )}
              </div>
            </div>

            {/* Predefined Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What did you appreciate? (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {PREDEFINED_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => handleTagToggle(tag.id)}
                      className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all duration-200 ${
                        isSelected
                          ? `${tag.color} scale-105 shadow-md`
                          : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {isSelected && <Check className="inline h-4 w-4 mr-1" />}
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Comments (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
                rows="4"
                className="input-field resize-none"
                placeholder="Share more details about your experience..."
              />
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-gray-500">
                  Help others by sharing specific details
                </p>
                <p className={`text-xs font-medium ${
                  remainingChars < 50 ? 'text-orange-600' : 'text-gray-500'
                }`}>
                  {remainingChars} characters remaining
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || rating === 0}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
