import User from '../models/User.js';
import Achievement from '../models/Achievement.js';
import UserAchievement from '../models/UserAchievement.js';

// Level thresholds
const LEVEL_THRESHOLDS = {
  1: { name: 'Novice', min: 0, max: 100 },
  2: { name: 'Learner', min: 101, max: 500 },
  3: { name: 'Contributor', min: 501, max: 1000 },
  4: { name: 'Expert', min: 1001, max: 2500 },
  5: { name: 'Master', min: 2501, max: 5000 },
  6: { name: 'Legend', min: 5001, max: Infinity }
};

// Point values for different activities
const POINT_VALUES = {
  PROFILE_COMPLETE: 50,
  SESSION_TEACHING: 10,
  SESSION_LEARNING: 5,
  FIVE_STAR_REVIEW: 20,
  WRITE_REVIEW: 5,
  NEW_CONNECTION: 5,
  ACHIEVEMENT_UNLOCK: 0, // Points come from achievement itself
  DAILY_LOGIN: 2,
  WEEKLY_STREAK: 10
};

/**
 * Award points to a user
 */
export const awardPoints = async (userId, points, reason = '') => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const oldPoints = user.gamification.totalPoints;
    const newPoints = oldPoints + points;
    
    user.gamification.totalPoints = newPoints;
    
    // Check if level changed
    const oldLevel = user.gamification.levelNumber;
    const newLevel = calculateLevel(newPoints);
    
    if (newLevel.number !== oldLevel) {
      user.gamification.level = newLevel.name;
      user.gamification.levelNumber = newLevel.number;
    }
    
    await user.save();
    
    return {
      pointsAwarded: points,
      totalPoints: newPoints,
      levelUp: newLevel.number > oldLevel,
      newLevel: newLevel.name,
      reason
    };
  } catch (error) {
    console.error('Error awarding points:', error);
    throw error;
  }
};

/**
 * Calculate user level based on points
 */
export const calculateLevel = (points) => {
  for (const [number, level] of Object.entries(LEVEL_THRESHOLDS)) {
    if (points >= level.min && points <= level.max) {
      return {
        number: parseInt(number),
        name: level.name,
        min: level.min,
        max: level.max,
        progress: level.max === Infinity ? 100 : ((points - level.min) / (level.max - level.min)) * 100
      };
    }
  }
  return { number: 1, name: 'Novice', min: 0, max: 100, progress: 0 };
};

/**
 * Update user streak
 */
export const updateStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const lastLogin = user.gamification.streak.lastLoginDate;
    
    if (!lastLogin) {
      // First login
      user.gamification.streak.current = 1;
      user.gamification.streak.longest = 1;
      user.gamification.streak.lastLoginDate = today;
      await user.save();
      await awardPoints(userId, POINT_VALUES.DAILY_LOGIN, 'Daily login');
      return { streak: 1, isNew: true };
    }
    
    const lastLoginDate = new Date(lastLogin);
    lastLoginDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((today - lastLoginDate) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) {
      // Already logged in today
      return { streak: user.gamification.streak.current, isNew: false };
    } else if (daysDiff === 1) {
      // Consecutive day
      user.gamification.streak.current += 1;
      user.gamification.streak.lastLoginDate = today;
      
      if (user.gamification.streak.current > user.gamification.streak.longest) {
        user.gamification.streak.longest = user.gamification.streak.current;
      }
      
      await user.save();
      await awardPoints(userId, POINT_VALUES.DAILY_LOGIN, 'Daily login');
      
      // Bonus for weekly streak
      if (user.gamification.streak.current % 7 === 0) {
        await awardPoints(userId, POINT_VALUES.WEEKLY_STREAK, 'Weekly streak bonus');
      }
      
      return { streak: user.gamification.streak.current, isNew: true, bonus: user.gamification.streak.current % 7 === 0 };
    } else {
      // Streak broken
      user.gamification.streak.current = 1;
      user.gamification.streak.lastLoginDate = today;
      await user.save();
      await awardPoints(userId, POINT_VALUES.DAILY_LOGIN, 'Daily login');
      return { streak: 1, isNew: true, broken: true };
    }
  } catch (error) {
    console.error('Error updating streak:', error);
    throw error;
  }
};

/**
 * Check and award achievements
 */
export const checkAchievements = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const achievements = await Achievement.getActiveAchievements();
    const newlyUnlocked = [];

    for (const achievement of achievements) {
      const userAchievement = await UserAchievement.findOne({
        user: userId,
        achievement: achievement._id
      });

      // Skip if already unlocked
      if (userAchievement && userAchievement.isUnlocked) {
        continue;
      }

      let shouldUnlock = false;
      let currentCount = 0;

      // Check requirement
      switch (achievement.requirement.type) {
        case 'session_count':
          if (achievement.requirement.condition === 'teaching') {
            currentCount = user.gamification.stats.sessionsTeaching;
          } else if (achievement.requirement.condition === 'learning') {
            currentCount = user.gamification.stats.sessionsLearning;
          } else {
            currentCount = user.gamification.stats.sessionsCompleted;
          }
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;

        case 'skill_count':
          currentCount = user.skillsOffered.length + user.skillsWanted.length;
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;

        case 'connection_count':
          currentCount = user.gamification.stats.connectionsCount;
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;

        case 'review_count':
          currentCount = user.gamification.stats.reviewsGiven;
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;

        case 'rating':
          if (achievement.requirement.condition === '5-star') {
            currentCount = user.gamification.stats.fiveStarReviews;
            shouldUnlock = currentCount >= achievement.requirement.count;
          }
          break;

        case 'profile_complete':
          const completeness = calculateProfileCompleteness(user);
          currentCount = completeness;
          shouldUnlock = completeness >= 100;
          break;

        case 'credit_count':
          currentCount = user.skillCredits;
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;

        case 'streak':
          currentCount = user.gamification.streak.current;
          shouldUnlock = currentCount >= achievement.requirement.count;
          break;
      }

      // Update or create user achievement
      if (shouldUnlock) {
        const unlocked = await UserAchievement.unlockAchievement(userId, achievement._id);
        if (unlocked.unlockedAt && !unlocked.notified) {
          newlyUnlocked.push({
            achievement,
            unlockedAt: unlocked.unlockedAt
          });
          unlocked.notified = true;
          await unlocked.save();
          
          // Award points
          await awardPoints(userId, achievement.points, `Achievement: ${achievement.name}`);
        }
      } else {
        // Update progress
        await UserAchievement.updateProgress(userId, achievement._id, currentCount);
      }
    }

    return newlyUnlocked;
  } catch (error) {
    console.error('Error checking achievements:', error);
    throw error;
  }
};

/**
 * Calculate profile completeness percentage
 */
export const calculateProfileCompleteness = (user) => {
  let score = 0;
  const maxScore = 100;

  // Basic info (40 points)
  if (user.name) score += 10;
  if (user.email) score += 10;
  if (user.avatar && user.avatar !== 'https://via.placeholder.com/150/cccccc/ffffff?text=User') score += 10;
  if (user.bio) score += 10;

  // Skills (30 points)
  if (user.skillsOffered && user.skillsOffered.length > 0) score += 15;
  if (user.skillsWanted && user.skillsWanted.length > 0) score += 15;

  // Location (10 points)
  if (user.location) score += 10;

  // Availability (20 points)
  if (user.availability && user.availability.length > 0) score += 20;

  return Math.min(score, maxScore);
};

/**
 * Award points for session completion
 */
export const awardSessionPoints = async (userId, isTeacher) => {
  const points = isTeacher ? POINT_VALUES.SESSION_TEACHING : POINT_VALUES.SESSION_LEARNING;
  return await awardPoints(userId, points, isTeacher ? 'Teaching session completed' : 'Learning session completed');
};

/**
 * Award points for review
 */
export const awardReviewPoints = async (userId, rating) => {
  let points = POINT_VALUES.WRITE_REVIEW;
  let reason = 'Review written';
  
  if (rating === 5) {
    points += POINT_VALUES.FIVE_STAR_REVIEW;
    reason = '5-star review given';
  }
  
  return await awardPoints(userId, points, reason);
};

/**
 * Award points for new connection
 */
export const awardConnectionPoints = async (userId) => {
  return await awardPoints(userId, POINT_VALUES.NEW_CONNECTION, 'New connection made');
};

/**
 * Get leaderboard
 */
export const getLeaderboard = async (timeframe = 'all', limit = 100) => {
  try {
    let dateFilter = {};
    
    if (timeframe === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { updatedAt: { $gte: weekAgo } };
    } else if (timeframe === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = { updatedAt: { $gte: monthAgo } };
    }
    
    const users = await User.find(dateFilter)
      .select('name avatar gamification.totalPoints gamification.level gamification.levelNumber')
      .sort({ 'gamification.totalPoints': -1 })
      .limit(limit);
    
    return users.map((user, index) => ({
      rank: index + 1,
      userId: user._id,
      name: user.name,
      avatar: user.avatar,
      points: user.gamification.totalPoints,
      level: user.gamification.level,
      levelNumber: user.gamification.levelNumber
    }));
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    throw error;
  }
};

/**
 * Get user rank
 */
export const getUserRank = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const rank = await User.countDocuments({
      'gamification.totalPoints': { $gt: user.gamification.totalPoints }
    });

    return rank + 1;
  } catch (error) {
    console.error('Error getting user rank:', error);
    throw error;
  }
};

/**
 * Update user stats
 */
export const updateUserStats = async (userId, statType, increment = 1) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.gamification.stats[statType] !== undefined) {
      user.gamification.stats[statType] += increment;
      await user.save();
    }

    return user.gamification.stats;
  } catch (error) {
    console.error('Error updating user stats:', error);
    throw error;
  }
};

export default {
  awardPoints,
  calculateLevel,
  updateStreak,
  checkAchievements,
  calculateProfileCompleteness,
  awardSessionPoints,
  awardReviewPoints,
  awardConnectionPoints,
  getLeaderboard,
  getUserRank,
  updateUserStats,
  POINT_VALUES,
  LEVEL_THRESHOLDS
};
