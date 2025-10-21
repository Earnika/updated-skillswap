import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillService } from '../services/skillService';
import { bookingService } from '../services/bookingService';
import { Clock, MapPin, Star, Calendar, User } from 'lucide-react';

const SkillDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    scheduledDate: '',
    duration: 60,
    notes: '',
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSkillDetail();
  }, [id]);

  const fetchSkillDetail = async () => {
    try {
      const response = await skillService.getSkillById(id);
      setSkill(response.data);
    } catch (error) {
      console.error('Error fetching skill:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setError('');
    setSuccess('');
    setBookingLoading(true);

    try {
      await bookingService.createBooking({
        skillId: id,
        ...bookingData,
      });
      setSuccess('Booking request sent successfully!');
      setBookingData({ scheduledDate: '', duration: 60, notes: '' });
      setTimeout(() => navigate('/bookings'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!skill) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card text-center py-12">
          <p className="text-gray-600">Skill not found</p>
        </div>
      </div>
    );
  }

  const isOwnSkill = user?._id === skill.provider._id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skill Header */}
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{skill.title}</h1>
                <span className="inline-block px-3 py-1 text-sm font-medium bg-primary-100 text-primary-700 rounded">
                  {skill.category}
                </span>
              </div>
              <div className="flex items-center space-x-1 text-yellow-500">
                <Star className="h-6 w-6 fill-current" />
                <span className="text-lg font-semibold text-gray-700">
                  {skill.rating > 0 ? skill.rating.toFixed(1) : 'New'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>{skill.timePerSession} minutes per session</span>
              </div>
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>{skill.level}</span>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-700 leading-relaxed">{skill.description}</p>
            </div>

            {skill.tags && skill.tags.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {skill.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Provider Info */}
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">About the Provider</h2>
            <div className="flex items-start space-x-4">
              <img
                src={skill.provider.avatar || 'https://via.placeholder.com/80'}
                alt={skill.provider.name}
                className="h-16 w-16 rounded-full"
              />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{skill.provider.name}</h3>
                {skill.provider.location && (
                  <div className="flex items-center space-x-1 text-gray-600 text-sm mb-2">
                    <MapPin className="h-4 w-4" />
                    <span>{skill.provider.location}</span>
                  </div>
                )}
                {skill.provider.bio && (
                  <p className="text-gray-700 text-sm">{skill.provider.bio}</p>
                )}
                <div className="mt-2 flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <span className="font-medium">{skill.provider.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-gray-600">
                    {skill.provider.reviewCount} reviews
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Book This Skill</h2>

            {isOwnSkill ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-lg">
                This is your skill. You cannot book your own skills.
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-4">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg text-sm">
                    {success}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Calendar className="inline h-4 w-4 mr-1" />
                    Scheduled Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    className="input-field"
                    value={bookingData.scheduledDate}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, scheduledDate: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (minutes)
                  </label>
                  <select
                    className="input-field"
                    value={bookingData.duration}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, duration: parseInt(e.target.value) })
                    }
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>120 minutes</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Credits needed: {Math.ceil(bookingData.duration / 60)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    rows="3"
                    className="input-field"
                    placeholder="Any specific requirements or questions..."
                    value={bookingData.notes}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, notes: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookingLoading ? 'Booking...' : 'Request Booking'}
                </button>

                {!isAuthenticated && (
                  <p className="text-xs text-gray-500 text-center">
                    You need to be logged in to book
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillDetail;
