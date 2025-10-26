import Analytics from '../models/Analytics.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import Match from '../models/Match.js';
import Review from '../models/Review.js';
import logger from '../utils/logger.js';

/**
 * Generate daily analytics
 */
export const generateDailyAnalytics = async (date = new Date()) => {
  try {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // User metrics
    const totalUsers = await User.countDocuments();
    const newUsers = await User.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });
    
    const activeUsers = await Session.distinct('participants.user', {
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).then(users => users.length);

    const profileCompletions = await User.countDocuments({
      'gamification.stats.profileCompleteness': 100,
      updatedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    // Session metrics
    const sessionsCreated = await Session.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const sessionsCompleted = await Session.countDocuments({
      status: 'completed',
      completedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const sessionsCancelled = await Session.countDocuments({
      status: 'cancelled',
      updatedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const completedSessions = await Session.find({
      status: 'completed',
      completedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const averageSessionRating = completedSessions.length > 0
      ? completedSessions.reduce((sum, s) => sum + (s.rating || 0), 0) / completedSessions.length
      : 0;

    const totalSessionMinutes = completedSessions.reduce((sum, s) => sum + (s.duration || 0), 0);

    // Match metrics
    const matchesCreated = await Match.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const matchesConnected = await Match.countDocuments({
      status: 'connected',
      updatedAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const matchSuccessRate = matchesCreated > 0
      ? (matchesConnected / matchesCreated) * 100
      : 0;

    // Credit metrics
    const creditTransactions = await User.aggregate([
      {
        $match: {
          updatedAt: { $gte: startOfDay, $lte: endOfDay }
        }
      },
      {
        $group: {
          _id: null,
          totalCredits: { $sum: '$skillCredits' }
        }
      }
    ]);

    // Review metrics
    const reviewsSubmitted = await Review.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const reviews = await Review.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Top skills
    const topSkills = await Session.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        }
      },
      {
        $group: {
          _id: '$skill',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          skill: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // Skill categories
    const skillCategories = await Session.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        }
      },
      {
        $group: {
          _id: '$category',
          sessionsCount: { $sum: 1 }
        }
      },
      {
        $project: {
          category: '$_id',
          sessionsCount: 1,
          _id: 0
        }
      }
    ]);

    // Conversion funnel
    const registered = newUsers;
    const profileComplete = profileCompletions;
    const firstMatch = await User.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      'gamification.stats.connectionsCount': { $gte: 1 }
    });
    const firstSession = await User.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      'gamification.stats.sessionsCompleted': { $gte: 1 }
    });

    // Top locations
    const topLocations = await User.aggregate([
      {
        $match: {
          location: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: '$location',
          userCount: { $sum: 1 }
        }
      },
      {
        $sort: { userCount: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          location: '$_id',
          userCount: 1,
          _id: 0
        }
      }
    ]);

    // Create or update analytics record
    const analytics = await Analytics.findOneAndUpdate(
      { date: startOfDay, type: 'daily' },
      {
        metrics: {
          totalUsers,
          newUsers,
          activeUsers,
          profileCompletions,
          sessionsCreated,
          sessionsCompleted,
          sessionsCancelled,
          averageSessionRating,
          totalSessionMinutes,
          matchesCreated,
          matchesConnected,
          matchSuccessRate,
          creditsEarned: 0, // Calculate from transactions
          creditsSpent: 0,  // Calculate from transactions
          reviewsSubmitted,
          averageRating,
          averageSessionsPerUser: totalUsers > 0 ? sessionsCompleted / totalUsers : 0,
          retentionRate: 0, // Calculate separately
        },
        topSkills,
        skillCategories,
        funnel: {
          registered,
          profileComplete,
          firstMatch,
          firstSession,
        },
        topLocations,
      },
      { upsert: true, new: true }
    );

    logger.logBusinessEvent('ANALYTICS_GENERATED', {
      date: startOfDay,
      type: 'daily',
      metrics: analytics.metrics,
    });

    return analytics;
  } catch (error) {
    logger.logError(error, { context: 'generateDailyAnalytics' });
    throw error;
  }
};

/**
 * Get analytics for date range
 */
export const getAnalyticsForRange = async (startDate, endDate, type = 'daily') => {
  try {
    return await Analytics.getAnalytics(startDate, endDate, type);
  } catch (error) {
    logger.logError(error, { context: 'getAnalyticsForRange' });
    throw error;
  }
};

/**
 * Get user growth data
 */
export const getUserGrowth = async (days = 30) => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const analytics = await Analytics.getAnalytics(startDate, endDate, 'daily');

    return analytics.map(a => ({
      date: a.date,
      totalUsers: a.metrics.totalUsers,
      newUsers: a.metrics.newUsers,
      activeUsers: a.metrics.activeUsers,
    }));
  } catch (error) {
    logger.logError(error, { context: 'getUserGrowth' });
    throw error;
  }
};

/**
 * Get session statistics
 */
export const getSessionStats = async (days = 30) => {
  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const analytics = await Analytics.getAnalytics(startDate, endDate, 'daily');

    return {
      timeline: analytics.map(a => ({
        date: a.date,
        created: a.metrics.sessionsCreated,
        completed: a.metrics.sessionsCompleted,
        cancelled: a.metrics.sessionsCancelled,
      })),
      totals: {
        created: analytics.reduce((sum, a) => sum + a.metrics.sessionsCreated, 0),
        completed: analytics.reduce((sum, a) => sum + a.metrics.sessionsCompleted, 0),
        cancelled: analytics.reduce((sum, a) => sum + a.metrics.sessionsCancelled, 0),
      },
    };
  } catch (error) {
    logger.logError(error, { context: 'getSessionStats' });
    throw error;
  }
};

/**
 * Get real-time statistics
 */
export const getRealTimeStats = async () => {
  try {
    const now = new Date();
    const last5Minutes = new Date(now.getTime() - 5 * 60 * 1000);
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Active users (logged in within last 5 minutes)
    const activeUsersNow = await User.countDocuments({
      lastActive: { $gte: last5Minutes }
    });

    // Ongoing sessions
    const ongoingSessions = await Session.countDocuments({
      status: 'in-progress',
      startTime: { $lte: now },
      endTime: { $gte: now }
    });

    // Recent signups (last 24 hours)
    const recentSignups = await User.find({
      createdAt: { $gte: last24Hours }
    })
      .select('name avatar createdAt')
      .sort({ createdAt: -1 })
      .limit(10);

    // Recent matches (last 24 hours)
    const recentMatches = await Match.find({
      createdAt: { $gte: last24Hours }
    })
      .populate('user1 user2', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    // Recent sessions (last 24 hours)
    const recentSessions = await Session.find({
      createdAt: { $gte: last24Hours }
    })
      .populate('teacher learner', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    return {
      activeUsersNow,
      ongoingSessions,
      recentSignups,
      recentMatches,
      recentSessions,
      timestamp: now,
    };
  } catch (error) {
    logger.logError(error, { context: 'getRealTimeStats' });
    throw error;
  }
};

/**
 * Calculate cohort retention
 */
export const calculateCohortRetention = async (cohortDate) => {
  try {
    const cohortStart = new Date(cohortDate);
    cohortStart.setHours(0, 0, 0, 0);
    
    const cohortEnd = new Date(cohortDate);
    cohortEnd.setHours(23, 59, 59, 999);

    // Get users who signed up in this cohort
    const cohortUsers = await User.find({
      createdAt: { $gte: cohortStart, $lte: cohortEnd }
    }).select('_id');

    const cohortUserIds = cohortUsers.map(u => u._id);
    const cohortSize = cohortUserIds.length;

    if (cohortSize === 0) {
      return null;
    }

    // Calculate retention for each week
    const weeks = 12; // 12 weeks
    const retention = [];

    for (let week = 0; week < weeks; week++) {
      const weekStart = new Date(cohortStart);
      weekStart.setDate(weekStart.getDate() + week * 7);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const activeUsers = await Session.distinct('participants.user', {
        createdAt: { $gte: weekStart, $lte: weekEnd },
        'participants.user': { $in: cohortUserIds }
      });

      retention.push({
        week,
        activeUsers: activeUsers.length,
        retentionRate: (activeUsers.length / cohortSize) * 100,
      });
    }

    return {
      cohortDate: cohortStart,
      cohortSize,
      retention,
    };
  } catch (error) {
    logger.logError(error, { context: 'calculateCohortRetention' });
    throw error;
  }
};

export default {
  generateDailyAnalytics,
  getAnalyticsForRange,
  getUserGrowth,
  getSessionStats,
  getRealTimeStats,
  calculateCohortRetention,
};
