import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { searchService } from '../services/searchService';
import SkillCard from '../components/SkillCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { 
  Code, Palette, Globe, Briefcase, Heart, Music, 
  Camera, Utensils, TrendingUp, Star, Users, Clock 
} from 'lucide-react';

const SKILL_CATEGORIES = [
  { name: 'Programming', icon: Code, color: 'from-blue-500 to-cyan-500', description: 'Web, Mobile, AI & More' },
  { name: 'Design', icon: Palette, color: 'from-pink-500 to-rose-500', description: 'UI/UX, Graphic Design' },
  { name: 'Language', icon: Globe, color: 'from-green-500 to-emerald-500', description: 'Learn New Languages' },
  { name: 'Business', icon: Briefcase, color: 'from-indigo-500 to-purple-500', description: 'Marketing, Finance' },
  { name: 'Fitness', icon: Heart, color: 'from-red-500 to-orange-500', description: 'Yoga, Training, Sports' },
  { name: 'Music', icon: Music, color: 'from-purple-500 to-pink-500', description: 'Instruments, Vocals' },
  { name: 'Photography', icon: Camera, color: 'from-yellow-500 to-orange-500', description: 'Photo & Video' },
  { name: 'Cooking', icon: Utensils, color: 'from-orange-500 to-red-500', description: 'Cuisines & Baking' },
];

const Explore = () => {
  const [trendingSkills, setTrendingSkills] = useState([]);
  const [topTeachers, setTopTeachers] = useState([]);
  const [recentMembers, setRecentMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExploreData();
  }, []);

  const loadExploreData = async () => {
    setLoading(true);
    try {
      const [trending, teachers, recent] = await Promise.all([
        searchService.getTrendingSkills(6),
        searchService.getTopTeachers(8),
        searchService.getRecentlyJoined(8)
      ]);

      setTrendingSkills(trending.data || []);
      setTopTeachers(teachers.data || []);
      setRecentMembers(recent.data || []);
    } catch (error) {
      console.error('Error loading explore data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Explore Skills & Connect
            </h1>
            <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
              Discover thousands of skills, find expert teachers, and start your learning journey today
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Categories Grid */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Browse by Category</h2>
            <p className="text-gray-600">Find the perfect skill to learn or teach</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {SKILL_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  to={`/skills?category=${category.name}`}
                  className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className={`w-16 h-16 rounded-lg bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">{category.name}</h3>
                  <p className="text-sm text-gray-500">{category.description}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Trending Skills */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <TrendingUp className="h-8 w-8 text-indigo-600" />
                Trending Skills
              </h2>
              <p className="text-gray-600">Most popular skills right now</p>
            </div>
            <Link to="/skills" className="text-indigo-600 hover:text-indigo-700 font-medium">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonLoader type="card" count={6} />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingSkills.map((skill) => (
                <SkillCard key={skill._id} skill={skill} />
              ))}
            </div>
          )}
        </section>

        {/* Top Teachers */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Star className="h-8 w-8 text-yellow-500" />
                Top Teachers
              </h2>
              <p className="text-gray-600">Highest rated instructors on the platform</p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <SkeletonLoader type="list" count={8} />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {topTeachers.map((teacher) => (
                <Link
                  key={teacher._id}
                  to={`/profile/${teacher._id}`}
                  className="bg-white rounded-lg p-4 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
                >
                  <img
                    src={teacher.avatar || 'https://via.placeholder.com/80'}
                    alt={teacher.name}
                    className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-indigo-100"
                  />
                  <h3 className="font-bold text-gray-900 mb-1 truncate">{teacher.name}</h3>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">
                      {teacher.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({teacher.reviewCount})
                    </span>
                  </div>
                  {teacher.location && (
                    <p className="text-xs text-gray-500 truncate">{teacher.location}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recently Joined */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Users className="h-8 w-8 text-green-600" />
                Recently Joined
              </h2>
              <p className="text-gray-600">Welcome our newest community members</p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <SkeletonLoader type="list" count={8} />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {recentMembers.map((member) => (
                <Link
                  key={member._id}
                  to={`/profile/${member._id}`}
                  className="bg-white rounded-lg p-4 shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
                >
                  <img
                    src={member.avatar || 'https://via.placeholder.com/80'}
                    alt={member.name}
                    className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-green-100"
                  />
                  <h3 className="font-bold text-gray-900 mb-1 truncate">{member.name}</h3>
                  {member.location && (
                    <p className="text-xs text-gray-500 mb-2 truncate">{member.location}</p>
                  )}
                  <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    <span>
                      Joined {new Date(member.createdAt).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Explore;
