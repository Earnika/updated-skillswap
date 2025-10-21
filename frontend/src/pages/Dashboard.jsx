import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { skillService } from '../services/skillService';
import { Clock, Plus, TrendingUp, Calendar } from 'lucide-react';
import SkillCard from '../components/SkillCard';

const Dashboard = () => {
  const { user } = useAuth();
  const [mySkills, setMySkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMySkills();
  }, []);

  const fetchMySkills = async () => {
    try {
      const response = await skillService.getSkillsByProvider(user._id);
      setMySkills(response.data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Manage your skills and track your exchanges</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Time Credits</p>
              <p className="text-3xl font-bold text-primary-600">{user?.timeCredits}</p>
            </div>
            <div className="bg-primary-100 p-3 rounded-full">
              <Clock className="h-6 w-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Your Skills</p>
              <p className="text-3xl font-bold text-gray-900">{mySkills.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Rating</p>
              <p className="text-3xl font-bold text-gray-900">
                {user?.rating > 0 ? user.rating.toFixed(1) : 'N/A'}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/create-skill"
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-gray-300 hover:border-primary-500"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-primary-100 p-4 rounded-full">
              <Plus className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Add New Skill</h3>
              <p className="text-gray-600">Share your expertise with the community</p>
            </div>
          </div>
        </Link>

        <Link
          to="/bookings"
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-gray-300 hover:border-primary-500"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 p-4 rounded-full">
              <Calendar className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">View Bookings</h3>
              <p className="text-gray-600">Manage your upcoming sessions</p>
            </div>
          </div>
        </Link>
      </div>

      {/* My Skills Section */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Skills</h2>
          <Link to="/create-skill" className="btn-primary">
            <Plus className="h-4 w-4 inline mr-2" />
            Add Skill
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : mySkills.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mySkills.map((skill) => (
              <SkillCard key={skill._id} skill={skill} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-600 mb-4">You haven't added any skills yet</p>
            <Link to="/create-skill" className="btn-primary">
              Add Your First Skill
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
