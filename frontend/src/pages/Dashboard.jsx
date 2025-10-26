import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, Clock, Star, TrendingUp, 
  ArrowRight, Users, Award, Activity 
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import SessionCard from '../components/dashboard/SessionCard';
import MatchCard from '../components/dashboard/MatchCard';
import ActivityItem from '../components/dashboard/ActivityItem';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    stats: {
      upcomingSessions: 0,
      completedSessions: 0,
      timeCredits: 0,
      rating: 0
    },
    upcomingSessions: [],
    recommendedMatches: [],
    recentActivity: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [profileRes, sessionsRes, matchesRes] = await Promise.allSettled([
        api.get('/auth/profile'),
        api.get('/sessions/my-sessions?upcoming=true&limit=3'),
        api.get('/matches/recommendations?limit=5')
      ]);

      // Extract data from successful responses
      const profile = profileRes.status === 'fulfilled' ? profileRes.value.data : null;
      const sessions = sessionsRes.status === 'fulfilled' ? sessionsRes.value.data : [];
      const matches = matchesRes.status === 'fulfilled' ? matchesRes.value.data : [];

      // Mock activity data (replace with actual API call when available)
      const mockActivity = [
        {
          type: 'match',
          message: 'New match with Sarah Johnson for Web Development',
          createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString()
        },
        {
          type: 'session_request',
          message: 'Session request from Michael Chen for Python Programming',
          createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
        },
        {
          type: 'review_received',
          message: 'You received a 5-star review from Emma Williams',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
        },
        {
          type: 'session_completed',
          message: 'Session completed: Guitar Basics with Alex Turner',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
        }
      ];

      setDashboardData({
        stats: {
          upcomingSessions: sessions.length || 0,
          completedSessions: profile?.sessionsCompleted || 0,
          timeCredits: profile?.timeCredits || user?.timeCredits || 10,
          rating: profile?.rating || user?.rating || 0
        },
        upcomingSessions: sessions || [],
        recommendedMatches: matches || [],
        recentActivity: mockActivity
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set default values on error
      setDashboardData({
        stats: {
          upcomingSessions: 0,
          completedSessions: 0,
          timeCredits: user?.timeCredits || 10,
          rating: user?.rating || 0
        },
        upcomingSessions: [],
        recommendedMatches: [],
        recentActivity: []
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = (session) => {
    console.log('Joining session:', session);
    // Implement join meeting logic
    window.open(session.meetingLink || '/meeting/' + session.id, '_blank');
  };

  const handleCancelSession = async (session) => {
    if (window.confirm('Are you sure you want to cancel this session?')) {
      try {
        await api.delete(`/sessions/${session.id}`);
        fetchDashboardData(); // Refresh data
      } catch (error) {
        console.error('Error cancelling session:', error);
        alert('Failed to cancel session');
      }
    }
  };

  const handleConnect = async (match) => {
    try {
      await api.post(`/matches/${match.id}/connect`);
      alert('Connection request sent!');
    } catch (error) {
      console.error('Error connecting:', error);
      alert('Failed to send connection request');
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-lg text-gray-600">
            You have <span className="font-semibold text-indigo-600">{dashboardData.stats.timeCredits} credits</span> available
          </p>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={Calendar}
            title="Upcoming Sessions"
            value={dashboardData.stats.upcomingSessions}
            subtitle="This week"
            color="indigo"
          />
          <StatCard
            icon={TrendingUp}
            title="Sessions Completed"
            value={dashboardData.stats.completedSessions}
            subtitle="All time"
            trend={12}
            color="green"
          />
          <StatCard
            icon={Clock}
            title="Skill Credits"
            value={dashboardData.stats.timeCredits}
            subtitle="Available hours"
            color="purple"
          />
          <StatCard
            icon={Star}
            title="Average Rating"
            value={dashboardData.stats.rating > 0 ? dashboardData.stats.rating.toFixed(1) : 'N/A'}
            subtitle="Based on reviews"
            color="orange"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Sessions & Activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming Sessions Widget */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Calendar className="h-6 w-6 text-indigo-600" />
                  Upcoming Sessions
                </h2>
                <Link
                  to="/sessions"
                  className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center gap-1"
                >
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {dashboardData.upcomingSessions.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.upcomingSessions.map((session) => (
                    <SessionCard
                      key={session.id || session._id}
                      session={session}
                      onJoin={handleJoinSession}
                      onCancel={handleCancelSession}
                      compact
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No upcoming sessions</p>
                  <Link
                    to="/skills"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    Browse Skills
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Activity Feed */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Activity className="h-6 w-6 text-indigo-600" />
                  Recent Activity
                </h2>
              </div>

              {dashboardData.recentActivity.length > 0 ? (
                <div className="space-y-1">
                  {dashboardData.recentActivity.map((activity, index) => (
                    <ActivityItem key={index} activity={activity} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No recent activity</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Recommended Matches */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Users className="h-6 w-6 text-indigo-600" />
                  Recommended Matches
                </h2>
                <Link
                  to="/matches"
                  className="text-indigo-600 hover:text-indigo-700 font-medium text-sm flex items-center gap-1"
                >
                  Find More
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {dashboardData.recommendedMatches.length > 0 ? (
                <div className="space-y-4">
                  {dashboardData.recommendedMatches.slice(0, 3).map((match) => (
                    <MatchCard
                      key={match.id || match._id}
                      match={match}
                      onConnect={handleConnect}
                      compact
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No matches yet</p>
                  <Link
                    to="/skills"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
                  >
                    Add Skills to Get Matched
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Quick Actions Card */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-md p-6 text-white">
              <Award className="h-10 w-10 mb-4" />
              <h3 className="text-lg font-bold mb-2">Earn More Credits</h3>
              <p className="text-indigo-100 text-sm mb-4">
                Share your skills and earn time credits to learn new things!
              </p>
              <Link
                to="/create-skill"
                className="inline-flex items-center gap-2 bg-white text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors font-medium text-sm w-full justify-center"
              >
                Add Your Skills
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
