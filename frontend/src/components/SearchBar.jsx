import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, BookOpen, ArrowRight, Loader } from 'lucide-react';
import { searchService } from '../services/searchService';

const SearchBar = ({ className = '' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ users: [], skills: [] });
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceTimer = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ users: [], skills: [] });
      setShowDropdown(false);
      return;
    }

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer (300ms debounce)
    debounceTimer.current = setTimeout(() => {
      performSearch();
    }, 300);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const response = await searchService.globalSearch(query, 5);
      setResults({
        users: response.users || [],
        skills: response.skills || []
      });
      setShowDropdown(true);
      setSelectedIndex(-1);
    } catch (error) {
      console.error('Search error:', error);
      setResults({ users: [], skills: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  const handleUserClick = (userId) => {
    navigate(`/profile/${userId}`);
    setShowDropdown(false);
    setQuery('');
  };

  const handleSkillClick = (skillId) => {
    navigate(`/skills/${skillId}`);
    setShowDropdown(false);
    setQuery('');
  };

  const handleSeeAllResults = () => {
    navigate(`/explore?q=${encodeURIComponent(query)}`);
    setShowDropdown(false);
    setQuery('');
  };

  const handleKeyDown = (e) => {
    const totalItems = results.users.length + results.skills.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < totalItems - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex === -1) {
        handleSeeAllResults();
      } else if (selectedIndex < results.users.length) {
        handleUserClick(results.users[selectedIndex]._id);
      } else {
        const skillIndex = selectedIndex - results.users.length;
        handleSkillClick(results.skills[skillIndex]._id);
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const totalResults = results.users.length + results.skills.length;

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
          placeholder="Search users, skills..."
          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        {loading && (
          <Loader className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 animate-spin" />
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && totalResults > 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto animate-scale-in"
        >
          {/* Users Section */}
          {results.users.length > 0 && (
            <div className="p-2">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Users
              </div>
              {results.users.map((user, index) => (
                <button
                  key={user._id}
                  onClick={() => handleUserClick(user._id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors ${
                    selectedIndex === index ? 'bg-indigo-50' : ''
                  }`}
                >
                  <div className="flex-shrink-0">
                    <img
                      src={user.avatar || 'https://via.placeholder.com/40'}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-sm text-gray-500 truncate">
                      {user.location || 'No location'}
                    </p>
                  </div>
                  <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Skills Section */}
          {results.skills.length > 0 && (
            <div className="p-2 border-t border-gray-100">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Skills
              </div>
              {results.skills.map((skill, index) => {
                const globalIndex = results.users.length + index;
                return (
                  <button
                    key={skill._id}
                    onClick={() => handleSkillClick(skill._id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors ${
                      selectedIndex === globalIndex ? 'bg-indigo-50' : ''
                    }`}
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-medium text-gray-900 truncate">{skill.title}</p>
                      <p className="text-sm text-gray-500 truncate">
                        by {skill.provider?.name || 'Unknown'}
                      </p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded flex-shrink-0">
                      {skill.category}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* See All Results */}
          <div className="p-2 border-t border-gray-100">
            <button
              onClick={handleSeeAllResults}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors font-medium"
            >
              See all results
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* No Results */}
      {showDropdown && !loading && query.trim().length >= 2 && totalResults === 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-2xl border border-gray-200 z-50 p-8 text-center animate-scale-in"
        >
          <Search className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">No results found</p>
          <p className="text-sm text-gray-500 mt-1">
            Try different keywords or browse categories
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
