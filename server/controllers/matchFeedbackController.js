import MatchFeedback from '../models/MatchFeedback.js';
import Match from '../models/Match.js';

/**
 * @desc    Record match feedback (view, connect, dismiss)
 * @route   POST /api/matches/feedback
 * @access  Private
 */
export const recordMatchFeedback = async (req, res) => {
  try {
    const { matchedUserId, matchId, action, feedback, metadata } = req.body;
    const userId = req.user._id;

    if (!matchedUserId || !action) {
      return res.status(400).json({
        success: false,
        message: 'Matched user ID and action are required'
      });
    }

    // Get match score if match exists
    let matchScore = null;
    if (matchId) {
      const match = await Match.findById(matchId);
      if (match) {
        matchScore = match.matchScore;
      }
    }

    const feedbackData = {
      user: userId,
      matchedUser: matchedUserId,
      match: matchId,
      action,
      matchScore,
      feedback,
      metadata
    };

    const matchFeedback = await MatchFeedback.recordFeedback(feedbackData);

    res.status(201).json({
      success: true,
      message: 'Feedback recorded successfully',
      data: {
        feedback: matchFeedback
      }
    });
  } catch (error) {
    console.error('Record match feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording feedback',
      error: error.message
    });
  }
};

/**
 * @desc    Get user's feedback history
 * @route   GET /api/matches/feedback/history
 * @access  Private
 */
export const getFeedbackHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 50 } = req.query;

    const history = await MatchFeedback.getUserFeedbackHistory(userId, parseInt(limit));

    res.status(200).json({
      success: true,
      count: history.length,
      data: {
        history
      }
    });
  } catch (error) {
    console.error('Get feedback history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching feedback history',
      error: error.message
    });
  }
};

/**
 * @desc    Get match success statistics
 * @route   GET /api/matches/feedback/stats
 * @access  Private
 */
export const getMatchStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [successRate, aggregateStats] = await Promise.all([
      MatchFeedback.calculateSuccessRate(userId),
      MatchFeedback.getAggregateStats(userId)
    ]);

    res.status(200).json({
      success: true,
      data: {
        successRate: Math.round(successRate),
        stats: aggregateStats
      }
    });
  } catch (error) {
    console.error('Get match stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching match statistics',
      error: error.message
    });
  }
};

/**
 * @desc    Record session outcome feedback
 * @route   POST /api/matches/feedback/session-outcome
 * @access  Private
 */
export const recordSessionOutcome = async (req, res) => {
  try {
    const { matchedUserId, sessionId, completed, rating, wouldRecommend, comment } = req.body;
    const userId = req.user._id;

    if (!matchedUserId || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Matched user ID and session ID are required'
      });
    }

    const feedbackData = {
      user: userId,
      matchedUser: matchedUserId,
      action: 'session_completed',
      sessionOutcome: {
        completed: completed !== false,
        rating,
        wouldRecommend
      },
      feedback: {
        comment
      }
    };

    const feedback = await MatchFeedback.recordFeedback(feedbackData);

    res.status(201).json({
      success: true,
      message: 'Session outcome recorded successfully',
      data: {
        feedback
      }
    });
  } catch (error) {
    console.error('Record session outcome error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording session outcome',
      error: error.message
    });
  }
};

/**
 * @desc    Get skill recommendations based on user's history
 * @route   GET /api/matches/recommendations/skills
 * @access  Private
 */
export const getSkillRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get successful matches to understand what skills worked well
    const successfulMatches = await MatchFeedback.getSuccessfulMatchPatterns(userId);

    // Analyze which skills led to successful sessions
    const skillFrequency = {};
    
    successfulMatches.forEach(feedback => {
      const matchedUser = feedback.matchedUser;
      if (matchedUser && matchedUser.skillsOffered) {
        matchedUser.skillsOffered.forEach(skill => {
          skillFrequency[skill.name] = (skillFrequency[skill.name] || 0) + 1;
        });
      }
    });

    // Sort by frequency
    const recommendations = Object.entries(skillFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({
        skill,
        frequency: count,
        reason: `${count} successful session${count > 1 ? 's' : ''} with this skill`
      }));

    res.status(200).json({
      success: true,
      count: recommendations.length,
      data: {
        recommendations
      }
    });
  } catch (error) {
    console.error('Get skill recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting skill recommendations',
      error: error.message
    });
  }
};

export default {
  recordMatchFeedback,
  getFeedbackHistory,
  getMatchStats,
  recordSessionOutcome,
  getSkillRecommendations
};
