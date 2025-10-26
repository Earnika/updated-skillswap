import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';
import { checkAchievements, calculateProfileCompleteness } from '../services/gamificationService.js';

/**
 * @desc    Get all achievements with user progress
 * @route   GET /api/v1/achievements
 * @access  Private
 */
export const getAllAchievements = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category } = req.query;

    let query = { isActive: true };
    if (category) {
      query.category = category;
    }

    const achievements = await Achievement.find(query).sort({ category: 1, order: 1 });
    
    // Get user's progress for each achievement
    const achievementsWithProgress = await Promise.all(
      achievements.map(async (achievement) => {
        const userAchievement = await UserAchievement.findOne({
          user: userId,
          achievement: achievement._id
        });

        return {
          _id: achievement._id,
          name: achievement.name,
          description: achievement.description,
          icon: achievement.icon,
          category: achievement.category,
          points: achievement.points,
          rarity: achievement.rarity,
          isUnlocked: userAchievement?.isUnlocked || false,
          progress: userAchievement?.progress || 0,
          currentCount: userAchievement?.currentCount || 0,
          requiredCount: achievement.requirement.count,
          unlockedAt: userAchievement?.unlockedAt
        };
      })
    );

    res.status(200).json({
      success: true,
      count: achievementsWithProgress.length,
      data: {
        achievements: achievementsWithProgress
      }
    });
  } catch (error) {
    console.error('Get all achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching achievements',
      error: error.message
    });
  }
};

/**
 * @desc    Get user's unlocked achievements
 * @route   GET /api/v1/achievements/unlocked
 * @access  Private
 */
export const getUnlockedAchievements = async (req, res) => {
  try {
    const userId = req.user._id;

    const unlockedAchievements = await UserAchievement.getUserAchievements(userId, { unlocked: true });

    res.status(200).json({
      success: true,
      count: unlockedAchievements.length,
      data: {
        achievements: unlockedAchievements
      }
    });
  } catch (error) {
    console.error('Get unlocked achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching unlocked achievements',
      error: error.message
    });
  }
};

/**
 * @desc    Get achievement progress
 * @route   GET /api/v1/achievements/progress
 * @access  Private
 */
export const getAchievementProgress = async (req, res) => {
  try {
    const userId = req.user._id;

    const allProgress = await UserAchievement.getUserAchievements(userId);
    
    const stats = {
      total: await Achievement.countDocuments({ isActive: true }),
      unlocked: await UserAchievement.getUnlockedCount(userId),
      inProgress: allProgress.filter(ua => !ua.isUnlocked && ua.progress > 0).length
    };

    res.status(200).json({
      success: true,
      data: {
        stats,
        progress: allProgress
      }
    });
  } catch (error) {
    console.error('Get achievement progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching achievement progress',
      error: error.message
    });
  }
};

/**
 * @desc    Check and award new achievements
 * @route   POST /api/v1/achievements/check
 * @access  Private
 */
export const checkUserAchievements = async (req, res) => {
  try {
    const userId = req.user._id;

    const newlyUnlocked = await checkAchievements(userId);

    res.status(200).json({
      success: true,
      data: {
        newAchievements: newlyUnlocked,
        count: newlyUnlocked.length
      }
    });
  } catch (error) {
    console.error('Check achievements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error checking achievements',
      error: error.message
    });
  }
};

/**
 * @desc    Get recent achievement unlocks
 * @route   GET /api/v1/achievements/recent
 * @access  Private
 */
export const getRecentUnlocks = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 5 } = req.query;

    const recentUnlocks = await UserAchievement.getRecentUnlocks(userId, parseInt(limit));

    res.status(200).json({
      success: true,
      count: recentUnlocks.length,
      data: {
        achievements: recentUnlocks
      }
    });
  } catch (error) {
    console.error('Get recent unlocks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching recent unlocks',
      error: error.message
    });
  }
};

/**
 * @desc    Get achievement categories
 * @route   GET /api/v1/achievements/categories
 * @access  Private
 */
export const getAchievementCategories = async (req, res) => {
  try {
    const userId = req.user._id;

    const categories = await Achievement.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalPoints: { $sum: '$points' }
        }
      }
    ]);

    // Get unlocked count per category
    const categoriesWithProgress = await Promise.all(
      categories.map(async (cat) => {
        const unlockedCount = await UserAchievement.countDocuments({
          user: userId,
          isUnlocked: true,
          'achievement.category': cat._id
        });

        return {
          category: cat._id,
          total: cat.count,
          unlocked: unlockedCount,
          totalPoints: cat.totalPoints
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        categories: categoriesWithProgress
      }
    });
  } catch (error) {
    console.error('Get achievement categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching categories',
      error: error.message
    });
  }
};

export default {
  getAllAchievements,
  getUnlockedAchievements,
  getAchievementProgress,
  checkUserAchievements,
  getRecentUnlocks,
  getAchievementCategories
};
