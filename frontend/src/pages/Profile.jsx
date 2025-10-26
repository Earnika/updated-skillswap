import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import ProfileSkillCard from '../components/ProfileSkillCard';
import AvailabilityPicker from '../components/AvailabilityPicker';
import { 
  MapPin, Star, Calendar, Edit2, MessageCircle, Award, 
  Clock, TrendingUp, Mail, Phone, Globe, Loader
} from 'lucide-react';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState(null);
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [compatibility, setCompatibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isOwnProfile = !userId || userId === currentUser?._id;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Load profile data
      const profileData = isOwnProfile 
        ? await profileService.getMyProfile()
        : await profileService.getProfile(userId);
      setProfile(profileData.data);

      // Load skills offered
      const skillsData = await profileService.getSkillsOffered(userId || currentUser._id);
      setSkillsOffered(skillsData.data || []);

      // Load reviews
      const reviewsData = await profileService.getReviews(userId || currentUser._id);
      setReviews(reviewsData.data || []);

      // Load compatibility if viewing another user
      if (!isOwnProfile) {
        try {
          const compatData = await profileService.getCompatibilityScore(userId);
          setCompatibility(compatData.data);
        } catch (err) {
          // Compatibility might not be available
          console.log('Compatibility not available');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSession = () => {
    // Navigate to booking page with pre-filled user
    navigate(`/bookings/new?userId=${userId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <img
              src={profile.avatar || 'https://via.placeholder.com/150'}
              alt={profile.name}
              className="w-32 h-32 rounded-full border-4 border-white shadow-xl"
            />

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-2">{profile.name}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-indigo-100">
                    {profile.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{profile.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-current text-yellow-300" />
                      <span className="font-semibold">
                        {profile.rating > 0 ? profile.rating.toFixed(1) : 'New'}
                      </span>
                      <span className="text-sm">({profile.reviewCount || 0} reviews)</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {isOwnProfile ? (
                    <Link
                      to="/profile/edit"
                      className="flex items-center gap-2 bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium hover:bg-indigo-50 transition-colors"
                    >
                      <Edit2 className="h-4 w-4" />
                      Edit Profile
                    </Link>
                  ) : (
                    <button
                      onClick={handleRequestSession}
                      className="flex items-center gap-2 bg-white text-indigo-600 px-6 py-2 rounded-lg font-medium hover:bg-indigo-50 transition-colors"
                    >
                      <Calendar className="h-4 w-4" />
                      Request Session
                    </button>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6">
                {isOwnProfile && (
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                    <div className="text-2xl font-bold">{profile.timeCredits || 0}</div>
                    <div className="text-sm text-indigo-100">Time Credits</div>
                  </div>
                )}
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <div className="text-2xl font-bold">{skillsOffered.length}</div>
                  <div className="text-sm text-indigo-100">Skills Offered</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <div className="text-2xl font-bold">{profile.sessionsCompleted || 0}</div>
                  <div className="text-sm text-indigo-100">Sessions</div>
                </div>
              </div>
            </div>
          </div>

          {/* Compatibility Badge */}
          {compatibility && (
            <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-6 w-6 text-yellow-300" />
                <div>
                  <div className="font-semibold">Compatibility Score: {compatibility.score}%</div>
                  <div className="text-sm text-indigo-100">{compatibility.message}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Me */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
              <p className="text-gray-700 leading-relaxed">
                {profile.bio || 'No bio provided yet.'}
              </p>
            </div>

            {/* Skills I Teach */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Skills I Teach</h2>
              {skillsOffered.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {skillsOffered.map((skill) => (
                    <ProfileSkillCard
                      key={skill._id}
                      skill={skill}
                      type="offered"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No skills listed yet.
                </p>
              )}
            </div>

            {/* Skills I Want to Learn */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Skills I Want to Learn</h2>
              {profile.skillsWanted && profile.skillsWanted.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {profile.skillsWanted.map((skill, index) => (
                    <ProfileSkillCard
                      key={index}
                      skill={{ title: skill, category: 'General' }}
                      type="wanted"
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No learning interests listed yet.
                </p>
              )}
            </div>

            {/* Availability Calendar */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Availability Schedule
              </h2>
              <AvailabilityPicker
                availability={profile.availability || {}}
                onChange={() => {}}
                readOnly={true}
              />
            </div>

            {/* Recent Reviews */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Reviews</h2>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="border-b border-gray-200 pb-4 last:border-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={review.reviewer?.avatar || 'https://via.placeholder.com/40'}
                            alt={review.reviewer?.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <div className="font-semibold text-gray-900">
                              {review.reviewer?.name || 'Anonymous'}
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 ml-13">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No reviews yet.
                </p>
              )}
            </div>
          </div>

          {/* Right Column - Contact & Info */}
          <div className="space-y-6">
            {/* Contact Card */}
            {!isOwnProfile && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-bold text-gray-900 mb-4">Contact</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors">
                    <MessageCircle className="h-5 w-5" />
                    <span className="font-medium">Send Message</span>
                  </button>
                  {profile.email && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm">{profile.email}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Achievements */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-indigo-600" />
                Achievements
              </h3>
              <div className="space-y-3">
                {profile.badges && profile.badges.length > 0 ? (
                  profile.badges.map((badge, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl">{badge.icon}</div>
                      <div>
                        <div className="font-medium text-gray-900">{badge.name}</div>
                        <div className="text-xs text-gray-500">{badge.description}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No badges earned yet
                  </p>
                )}
              </div>
            </div>

            {/* Member Since */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-900 mb-4">Member Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Member since</span>
                  <span className="font-medium text-gray-900">
                    {new Date(profile.createdAt).toLocaleDateString('en-US', { 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Response time</span>
                  <span className="font-medium text-gray-900">
                    {profile.responseTime || 'Within 24h'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last active</span>
                  <span className="font-medium text-gray-900">
                    {profile.lastActive ? new Date(profile.lastActive).toLocaleDateString() : 'Recently'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
