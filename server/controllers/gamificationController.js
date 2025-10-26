import User from '../models/User.js';
import {
  getLeaderboard,
  getUserRank,
  updateStreak,
  calculateLevel,
  calculateProfileCompleteness
} from '../services/gamificationService.js';

/**
 * @desc    Get leaderboard
 * @route   GET /api/v1/gamification/leaderboard
 * @access  Private
 */
export const getLeaderboardData = async (req, res) => {
  try {
    const { timeframe = 'all', limit = 100 } = req.query;
    const userId = req.user._id;

    const leaderboard = await getLeaderboard(timeframe, parseInt(limit));
    const userRank = await getUserRank(userId);

    // Find user in leaderboard
    const userEntry = leaderboard.find(entry => entry.userId.toString() === userId.toString());

    res.status(200).json({
      success: true,
      data: {
        leaderboard,
        userRank,
        userEntry,
        timeframe
      }
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching leaderboard',
      error: error.message
    });
  }
};

/**
 * @desc    Get user's gamification stats
 * @route   GET /api/v1/gamification/stats
 * @access  Private
 */
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId).select('gamification');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const rank = await getUserRank(userId);
    const levelInfo = calculateLevel(user.gamification.totalPoints);

    res.status(200).json({
      success: true,
      data: {
        totalPoints: user.gamification.totalPoints,
        level: user.gamification.level,
        levelNumber: user.gamification.levelNumber,
        levelInfo,
        rank,
        streak: user.gamification.streak,
        stats: user.gamification.stats
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user stats',
      error: error.message
    });
  }
};

/**
 * @desc    Update daily login streak
 * @route   POST /api/v1/gamification/streak
 * @access  Private
 */
export const updateDailyStreak = async (req, res) => {
  try {
    const userId = req.user._id;

    const streakInfo = await updateStreak(userId);

    res.status(200).json({
      success: true,
      data: streakInfo
    });
  } catch (error) {
    console.error('Update streak error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating streak',
      error: error.message
    });
  }
};

/**
 * @desc    Get profile completeness
 * @route   GET /api/v1/gamification/profile-completeness
 * @access  Private
 */
export const getProfileCompletenessData = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const completeness = calculateProfileCompleteness(user);

    const breakdown = {
      basicInfo: {
        name: !!user.name,
        email: !!user.email,
        avatar: user.avatar && user.avatar !== 'https://via.placeholder.com/150/cccccc/ffffff?text=User',
        bio: !!user.bio
      },
      skills: {
        offered: user.skillsOffered && user.skillsOffered.length > 0,
        wanted: user.skillsWanted && user.skillsWanted.length > 0
      },
      location: !!user.location,
      availability: user.availability && user.availability.length > 0
    };

    res.status(200).json({
      success: true,
      data: {
        completeness,
        breakdown
      }
    });
  } catch (error) {
    console.error('Get profile completeness error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error calculating profile completeness',
      error: error.message
    });
  }
};

/**
 * @desc    Get level information
 * @route   GET /api/v1/gamification/levels
 * @access  Public
 */
export const getLevelInfo = async (req, res) => {
  try {
    const levels = [
      { number: 1, name: 'Novice', min: 0, max: 100, color: '#9CA3AF' },
      { number: 2, name: 'Learner', min: 101, max: 500, color: '#3B82F6' },
      { number: 3, name: 'Contributor', min: 501, max: 1000, color: '#10B981' },
      { number: 4, name: 'Expert', min: 1001, max: 2500, color: '#8B5CF6' },
      { number: 5, name: 'Master', min: 2501, max: 5000, color: '#F59E0B' },
      { number: 6, name: 'Legend', min: 5001, max: Infinity, color: '#EF4444' }
    ];

    res.status(200).json({
      success: true,
      data: {
        levels
      }
    });
  } catch (error) {
    console.error('Get level info error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching level info',
      error: error.message
    });
  }
};

/**
 * @desc    Get top users by category
 * @route   GET /api/v1/gamification/top-users
 * @access  Private
 */
export const getTopUsers = async (req, res) => {
  try {
    const { category = 'points', limit = 10 } = req.query;

    let sortField = 'gamification.totalPoints';
    
    if (category === 'teaching') {
      sortField = 'gamification.stats.sessionsTeaching';
    } else if (category === 'learning') {
      sortField = 'gamification.stats.sessionsLearning';
    } else if (category === 'connections') {
      sortField = 'gamification.stats.connectionsCount';
    } else if (category === 'streak') {
      sortField = 'gamification.streak.longest';
    }

    const users = await User.find()
      .select('name avatar gamification')
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users,
        category
      }
    });
  } catch (error) {
    console.error('Get top users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching top users',
      error: error.message
    });
  }
};

export default {
  getLeaderboardData,
  getUserStats,
  updateDailyStreak,
  getProfileCompletenessData,
  getLevelInfo,
  getTopUsers
};
