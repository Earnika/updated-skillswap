import { Link } from 'react-router-dom';
import { Users, Calendar, BookOpen, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const stats = [
    { icon: Users, label: 'Active Matches', value: '12', color: 'from-indigo-500 to-purple-500' },
    { icon: Calendar, label: 'Upcoming Sessions', value: '5', color: 'from-teal-500 to-cyan-500' },
    { icon: BookOpen, label: 'Skills Learning', value: '3', color: 'from-pink-500 to-rose-500' },
    { icon: TrendingUp, label: 'Skill Credits', value: '24', color: 'from-amber-500 to-orange-500' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/matches" className="block p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                <p className="font-semibold text-indigo-900">Find New Matches</p>
                <p className="text-sm text-indigo-600">Discover people to learn from</p>
              </Link>
              <Link to="/sessions" className="block p-4 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors">
                <p className="font-semibold text-teal-900">View Sessions</p>
                <p className="text-sm text-teal-600">Manage your learning sessions</p>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
            <p className="text-gray-600">No recent activity</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
