import { 
  Users, Calendar, Bell, Star, Search, 
  BookOpen, MessageSquare, Inbox 
} from 'lucide-react';

const EmptyState = ({ 
  type = 'default', 
  title, 
  message, 
  actionText, 
  onAction,
  icon: CustomIcon 
}) => {
  // Predefined empty states
  const presets = {
    matches: {
      icon: Users,
      title: 'No matches found',
      message: 'Start by adding your skills and interests. We\'ll help you find the perfect learning partners!',
      actionText: 'Add Your Skills',
      iconColor: 'text-blue-500',
      bgColor: 'bg-blue-50'
    },
    sessions: {
      icon: Calendar,
      title: 'No sessions yet',
      message: 'Book your first session to start learning or teaching. Connect with others and share knowledge!',
      actionText: 'Browse Skills',
      iconColor: 'text-green-500',
      bgColor: 'bg-green-50'
    },
    notifications: {
      icon: Bell,
      title: 'No notifications',
      message: 'You\'re all caught up! We\'ll notify you when something important happens.',
      actionText: null,
      iconColor: 'text-purple-500',
      bgColor: 'bg-purple-50'
    },
    reviews: {
      icon: Star,
      title: 'No reviews yet',
      message: 'Complete sessions to receive reviews from your learning partners.',
      actionText: 'View Sessions',
      iconColor: 'text-yellow-500',
      bgColor: 'bg-yellow-50'
    },
    search: {
      icon: Search,
      title: 'No results found',
      message: 'Try adjusting your search terms or filters to find what you\'re looking for.',
      actionText: 'Clear Filters',
      iconColor: 'text-gray-500',
      bgColor: 'bg-gray-50'
    },
    skills: {
      icon: BookOpen,
      title: 'No skills added',
      message: 'Add skills you can teach or want to learn to get started with SkillSwap.',
      actionText: 'Add Skills',
      iconColor: 'text-indigo-500',
      bgColor: 'bg-indigo-50'
    },
    messages: {
      icon: MessageSquare,
      title: 'No messages',
      message: 'Start a conversation with your learning partners.',
      actionText: 'Find Partners',
      iconColor: 'text-pink-500',
      bgColor: 'bg-pink-50'
    },
    inbox: {
      icon: Inbox,
      title: 'Inbox is empty',
      message: 'Nothing to see here. Check back later for updates!',
      actionText: null,
      iconColor: 'text-gray-500',
      bgColor: 'bg-gray-50'
    }
  };

  const preset = presets[type] || {};
  const Icon = CustomIcon || preset.icon || Inbox;
  const finalTitle = title || preset.title || 'Nothing here yet';
  const finalMessage = message || preset.message || 'Check back later for updates.';
  const finalActionText = actionText !== undefined ? actionText : preset.actionText;
  const iconColor = preset.iconColor || 'text-gray-500';
  const bgColor = preset.bgColor || 'bg-gray-50';

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {/* Icon */}
      <div className={`inline-flex items-center justify-center w-20 h-20 ${bgColor} rounded-full mb-6`}>
        <Icon className={`h-10 w-10 ${iconColor}`} />
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        {finalTitle}
      </h3>

      {/* Message */}
      <p className="text-gray-600 max-w-md mb-6">
        {finalMessage}
      </p>

      {/* Action Button */}
      {finalActionText && onAction && (
        <button
          onClick={onAction}
          className="btn-primary"
        >
          {finalActionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;

// Specific empty state components for convenience
export const NoMatches = ({ onAction }) => (
  <EmptyState type="matches" onAction={onAction} />
);

export const NoSessions = ({ onAction }) => (
  <EmptyState type="sessions" onAction={onAction} />
);

export const NoNotifications = () => (
  <EmptyState type="notifications" />
);

export const NoReviews = ({ onAction }) => (
  <EmptyState type="reviews" onAction={onAction} />
);

export const NoSearchResults = ({ onAction }) => (
  <EmptyState type="search" onAction={onAction} />
);

export const NoSkills = ({ onAction }) => (
  <EmptyState type="skills" onAction={onAction} />
);
