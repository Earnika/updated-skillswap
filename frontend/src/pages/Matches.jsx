import { useState, useEffect } from 'react';
import { matchService } from '../services/matchService';
import MatchCard from '../components/MatchCard';
import MatchDetailsModal from '../components/MatchDetailsModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { 
  Search, Filter, X, SlidersHorizontal, Users, 
  TrendingUp, Star, Coins, RefreshCw, AlertCircle
} from 'lucide-react';

const CATEGORIES = [
  'All Categories',
  'Programming',
  'Design',
  'Language',
  'Music',
  'Business',
  'Fitness',
  'Cooking',
  'Writing',
  'Photography',
  'Other'
];

const EXPERIENCE_LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

const SORT_OPTIONS = [
  { value: 'match', label: 'Best Match', icon: TrendingUp },
  { value: 'rating', label: 'Highest Rated', icon: Star },
  { value: 'credits', label: 'Most Credits', icon: Coins },
];

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    category: 'All Categories',
    level: 'All Levels',
    location: '',
    minScore: 0,
    maxScore: 100,
  });

  const [sortBy, setSortBy] = useState('match');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    loadMatches();
  }, [filters, sortBy, page]);

  const loadMatches = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {
        search: filters.search,
        category: filters.category !== 'All Categories' ? filters.category : undefined,
        level: filters.level !== 'All Levels' ? filters.level : undefined,
        location: filters.location || undefined,
        minScore: filters.minScore,
        maxScore: filters.maxScore,
        sortBy,
        page,
        limit: 12,
      };

      // Remove undefined values
      Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);

      const response = await matchService.getRecommendations(params);
      
      if (page === 1) {
        setMatches(response.data || []);
      } else {
        setMatches(prev => [...prev, ...(response.data || [])]);
      }
      
      setHasMore(response.data?.length === 12);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load matches');
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'All Categories',
      level: 'All Levels',
      location: '',
      minScore: 0,
      maxScore: 100,
    });
    setPage(1);
  };

  const handleViewDetails = (match) => {
    setSelectedMatch(match);
    setShowModal(true);
  };

  const handleConnect = async (match) => {
    try {
      await matchService.connectWithMatch(match.userId || match._id);
      alert('Connection request sent successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send connection request');
    }
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Discover Matches</h1>
              <p className="text-indigo-100 text-lg">
                Find people to exchange skills with based on your interests
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
            >
              <SlidersHorizontal className="h-5 w-5" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filter Sidebar */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </h2>
                <button
                  onClick={handleResetFilters}
                  className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                >
                  <RefreshCw className="h-4 w-4" />
                  Reset
                </button>
              </div>

              <div className="space-y-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search by skill
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={filters.search}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                      placeholder="e.g., React, Spanish..."
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="input-field"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Experience Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience Level
                  </label>
                  <select
                    value={filters.level}
                    onChange={(e) => handleFilterChange('level', e.target.value)}
                    className="input-field"
                  >
                    {EXPERIENCE_LEVELS.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location (optional)
                  </label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    placeholder="City or Country"
                    className="input-field"
                  />
                </div>

                {/* Match Score Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Match Score: {filters.minScore}% - {filters.maxScore}%
                  </label>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filters.minScore}
                      onChange={(e) => handleFilterChange('minScore', parseInt(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={filters.maxScore}
                      onChange={(e) => handleFilterChange('maxScore', parseInt(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            {/* Sort and Count */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-gray-600">
                <Users className="h-5 w-5" />
                <span className="font-medium">
                  {loading ? 'Loading...' : `${matches.length} matches found`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Sort by:</span>
                <div className="flex gap-2">
                  {SORT_OPTIONS.map(option => {
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.value}
                        onClick={() => {
                          setSortBy(option.value);
                          setPage(1);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          sortBy === option.value
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="hidden sm:inline">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Error State */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Loading State */}
            {loading && page === 1 && (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                <SkeletonLoader type="card" count={6} />
              </div>
            )}

            {/* Empty State */}
            {!loading && matches.length === 0 && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-10 w-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No matches found</h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or search criteria
                </p>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>💡 <strong>Tip:</strong> Broaden your search by selecting "All Categories"</p>
                  <p>💡 <strong>Tip:</strong> Lower the minimum match score</p>
                  <p>💡 <strong>Tip:</strong> Add more skills to your profile to get better matches</p>
                </div>
                <button
                  onClick={handleResetFilters}
                  className="mt-6 btn-primary"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* Matches Grid */}
            {!loading && matches.length > 0 && (
              <>
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {matches.map((match) => (
                    <MatchCard
                      key={match._id || match.userId}
                      match={match}
                      onViewDetails={handleViewDetails}
                      onConnect={handleConnect}
                    />
                  ))}
                </div>

                {/* Load More */}
                {hasMore && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleLoadMore}
                      disabled={loading}
                      className="btn-primary px-8"
                    >
                      {loading ? 'Loading...' : 'Load More Matches'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Match Details Modal */}
      <MatchDetailsModal
        match={selectedMatch}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConnect={handleConnect}
      />
    </div>
  );
};

export default Matches;
