import User from '../models/User.js';
import Match from '../models/Match.js';
import MatchFeedback from '../models/MatchFeedback.js';
import { findBestMatches, calculateMatchScore } from '../utils/matchingAlgorithm.js';
import { findEnhancedMatches, calculateEnhancedMatchScore } from '../utils/enhancedMatchingAlgorithm.js';

// Simple in-memory cache for match calculations
const matchCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get cache key for user matches
 */
const getCacheKey = (userId) => `matches_${userId}`;

/**
 * Get cached matches or null if expired
 */
const getCachedMatches = (userId) => {
  const key = getCacheKey(userId);
  const cached = matchCache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  
  matchCache.delete(key);
  return null;
};

/**
 * Cache matches for a user
 */
const cacheMatches = (userId, data) => {
  const key = getCacheKey(userId);
  matchCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

/**
 * Invalidate cache for a user
 */
const invalidateCache = (userId) => {
  matchCache.delete(getCacheKey(userId));
};

/**
 * @desc    Find and calculate matches for current user
 * @route   GET /api/matches/recommendations
 * @access  Private
 */
export const getRecommendedMatches = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    
    // Check cache first
    const cachedMatches = getCachedMatches(currentUserId);
    if (cachedMatches) {
      return res.status(200).json({
        success: true,
        cached: true,
        count: cachedMatches.length,
        data: {
          matches: cachedMatches
        }
      });
    }
    
    // Get current user with full details
    const currentUser = await User.findById(currentUserId);
    
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get all other users
    const allUsers = await User.find({ _id: { $ne: currentUserId } });
    
    // Use enhanced AI/ML algorithm if available, fallback to basic
    const useEnhancedAlgorithm = process.env.USE_ENHANCED_MATCHING !== 'false';
    const matches = useEnhancedAlgorithm 
      ? await findEnhancedMatches(currentUser, allUsers, 10)
      : findBestMatches(currentUser, allUsers, 10);
    
    // Get existing match records from database
    const existingMatches = await Match.find({
      $or: [
        { user1: currentUserId },
        { user2: currentUserId }
      ]
    });
    
    // Format response with match status
    const formattedMatches = matches.map(match => {
      const existingMatch = existingMatches.find(m =>
        (m.user1.equals(currentUserId) && m.user2.equals(match.user._id)) ||
        (m.user2.equals(currentUserId) && m.user1.equals(match.user._id))
      );
      
      return {
        matchId: existingMatch?._id || null,
        matchScore: match.matchScore,
        breakdown: match.breakdown || match.scoreBreakdown,
        details: match.details,
        matchExplanation: match.matchExplanation,
        confidenceScore: match.confidenceScore,
        mlPrediction: match.mlPrediction,
        status: existingMatch?.status || 'new',
        user: {
          id: match.user._id,
          name: match.user.name,
          email: match.user.email,
          avatar: match.user.avatar,
          bio: match.user.bio,
          location: match.user.location,
          rating: match.user.rating,
          totalReviews: match.user.totalReviews,
          skillsOffered: match.user.skillsOffered,
          skillsWanted: match.user.skillsWanted,
          availability: match.user.availability
        }
      };
    });
    
    // Cache the results
    cacheMatches(currentUserId, formattedMatches);
    
    res.status(200).json({
      success: true,
      cached: false,
      count: formattedMatches.length,
      data: {
        matches: formattedMatches
      }
    });
  } catch (error) {
    console.error('Get recommended matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting match recommendations',
      error: error.message
    });
  }
};

/**
 * @desc    Save or update match in database
 * @route   POST /api/matches/save
 * @access  Private
 */
export const saveMatch = async (req, res) => {
  try {
    const { otherUserId, matchScore, commonSkills } = req.body;
    const currentUserId = req.user._id;
    
    if (!otherUserId) {
      return res.status(400).json({
        success: false,
        message: 'Other user ID is required'
      });
    }
    
    // Check if other user exists
    const otherUser = await User.findById(otherUserId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'Other user not found'
      });
    }
    
    // Use Match model's findOrCreate method
    const match = await Match.findOrCreate(currentUserId, otherUserId, {
      matchScore: matchScore || 0,
      commonSkills: commonSkills || [],
      status: 'suggested'
    });
    
    res.status(201).json({
      success: true,
      message: 'Match saved successfully',
      data: {
        match
      }
    });
  } catch (error) {
    console.error('Save match error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error saving match',
      error: error.message
    });
  }
};

/**
 * @desc    Connect with a matched user
 * @route   POST /api/matches/connect/:matchId
 * @access  Private
 */
export const connectWithMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const currentUserId = req.user._id;
    
    // Find the match
    const match = await Match.findById(matchId)
      .populate('user1', 'name email avatar')
      .populate('user2', 'name email avatar');
    
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }
    
    // Verify current user is part of this match
    if (!match.user1._id.equals(currentUserId) && !match.user2._id.equals(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this match'
      });
    }
    
    // Update status to connected
    match.status = 'connected';
    await match.save();
    
    // Invalidate cache for both users
    invalidateCache(match.user1._id);
    invalidateCache(match.user2._id);
    
    res.status(200).json({
      success: true,
      message: 'Successfully connected with user',
      data: {
        match
      }
    });
  } catch (error) {
    console.error('Connect with match error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error connecting with match',
      error: error.message
    });
  }
};

/**
 * @desc    Dismiss a match suggestion
 * @route   DELETE /api/matches/dismiss/:matchId
 * @access  Private
 */
export const dismissMatch = async (req, res) => {
  try {
    const { matchId } = req.params;
    const currentUserId = req.user._id;
    
    // Find the match
    const match = await Match.findById(matchId);
    
    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }
    
    // Verify current user is part of this match
    if (!match.user1.equals(currentUserId) && !match.user2.equals(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to dismiss this match'
      });
    }
    
    // Update status to inactive
    match.status = 'inactive';
    await match.save();
    
    // Invalidate cache
    invalidateCache(currentUserId);
    
    res.status(200).json({
      success: true,
      message: 'Match dismissed successfully',
      data: {
        matchId: match._id
      }
    });
  } catch (error) {
    console.error('Dismiss match error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error dismissing match',
      error: error.message
    });
  }
};

/**
 * @desc    Get all connected matches for current user
 * @route   GET /api/matches/connected
 * @access  Private
 */
export const getConnectedMatches = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    
    // Find all connected matches
    const matches = await Match.find({
      $or: [
        { user1: currentUserId },
        { user2: currentUserId }
      ],
      status: 'connected'
    })
      .populate('user1', 'name email avatar bio location rating totalReviews skillsOffered skillsWanted')
      .populate('user2', 'name email avatar bio location rating totalReviews skillsOffered skillsWanted')
      .sort({ updatedAt: -1 });
    
    // Format response to show the "other" user
    const formattedMatches = matches.map(match => {
      const otherUser = match.user1._id.equals(currentUserId) ? match.user2 : match.user1;
      
      return {
        matchId: match._id,
        matchScore: match.matchScore,
        commonSkills: match.commonSkills,
        status: match.status,
        connectedAt: match.updatedAt,
        user: {
          id: otherUser._id,
          name: otherUser.name,
          email: otherUser.email,
          avatar: otherUser.avatar,
          bio: otherUser.bio,
          location: otherUser.location,
          rating: otherUser.rating,
          totalReviews: otherUser.totalReviews,
          skillsOffered: otherUser.skillsOffered,
          skillsWanted: otherUser.skillsWanted
        }
      };
    });
    
    res.status(200).json({
      success: true,
      count: formattedMatches.length,
      data: {
        matches: formattedMatches
      }
    });
  } catch (error) {
    console.error('Get connected matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching connected matches',
      error: error.message
    });
  }
};

/**
 * @desc    Calculate match score between current user and specific user
 * @route   GET /api/matches/score/:userId
 * @access  Private
 */
export const getMatchScore = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const { userId } = req.params;
    
    if (currentUserId.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot calculate match score with yourself'
      });
    }
    
    const currentUser = await User.findById(currentUserId);
    const otherUser = await User.findById(userId);
    
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const matchData = calculateMatchScore(currentUser, otherUser);
    
    res.status(200).json({
      success: true,
      data: {
        matchScore: matchData.totalScore,
        breakdown: matchData.breakdown,
        details: matchData.details,
        otherUser: {
          id: otherUser._id,
          name: otherUser.name,
          avatar: otherUser.avatar
        }
      }
    });
  } catch (error) {
    console.error('Get match score error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error calculating match score',
      error: error.message
    });
  }
};
