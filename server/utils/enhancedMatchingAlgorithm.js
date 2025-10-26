/**
 * Enhanced AI/ML-powered skill matching algorithm
 * Uses semantic similarity, skill taxonomy, and user feedback
 */

import { calculateSemanticSimilarity, cosineSimilarity } from '../services/embeddingService.js';
import { 
  areSkillsRelated, 
  calculateCategorySimilarity,
  getComplementarySkills 
} from './skillTaxonomy.js';
import MatchFeedback from '../models/MatchFeedback.js';

/**
 * Calculate semantic skill similarity using embeddings (0-50 points)
 * This replaces the simple name matching with AI-powered semantic understanding
 */
export const calculateSemanticSkillMatch = (user1, user2) => {
  let score = 0;
  const maxScore = 50;
  const matches = [];
  
  const user1CanTeach = user1.skillsOffered || [];
  const user2WantsToLearn = user2.skillsWanted || [];
  const user2CanTeach = user2.skillsOffered || [];
  const user1WantsToLearn = user1.skillsWanted || [];
  
  let totalSimilarity = 0;
  let matchCount = 0;
  
  // Check user1 teaching user2
  user1CanTeach.forEach(offered => {
    user2WantsToLearn.forEach(wanted => {
      let similarity = 0;
      
      // Exact match
      if (offered.name.toLowerCase() === wanted.name.toLowerCase()) {
        similarity = 100;
      }
      // Semantic similarity using embeddings
      else if (offered.embedding && wanted.embedding) {
        similarity = calculateSemanticSimilarity(offered, wanted);
      }
      // Category-based similarity
      else {
        similarity = calculateCategorySimilarity(offered.name, wanted.name);
      }
      
      // Check if skills are complementary
      const complementary = getComplementarySkills(offered.name);
      if (complementary.includes(wanted.name)) {
        similarity = Math.max(similarity, 75);
      }
      
      if (similarity > 50) {
        totalSimilarity += similarity;
        matchCount++;
        matches.push({
          teacher: user1._id,
          learner: user2._id,
          skill: offered.name,
          wantedSkill: wanted.name,
          similarity
        });
      }
    });
  });
  
  // Check user2 teaching user1
  user2CanTeach.forEach(offered => {
    user1WantsToLearn.forEach(wanted => {
      let similarity = 0;
      
      if (offered.name.toLowerCase() === wanted.name.toLowerCase()) {
        similarity = 100;
      }
      else if (offered.embedding && wanted.embedding) {
        similarity = calculateSemanticSimilarity(offered, wanted);
      }
      else {
        similarity = calculateCategorySimilarity(offered.name, wanted.name);
      }
      
      const complementary = getComplementarySkills(offered.name);
      if (complementary.includes(wanted.name)) {
        similarity = Math.max(similarity, 75);
      }
      
      if (similarity > 50) {
        totalSimilarity += similarity;
        matchCount++;
        matches.push({
          teacher: user2._id,
          learner: user1._id,
          skill: offered.name,
          wantedSkill: wanted.name,
          similarity
        });
      }
    });
  });
  
  // Calculate score
  if (matchCount > 0) {
    const avgSimilarity = totalSimilarity / matchCount;
    score = (avgSimilarity / 100) * maxScore;
    
    // Bonus for bidirectional matches
    const user1Teaching = matches.filter(m => m.teacher.equals(user1._id)).length;
    const user2Teaching = matches.filter(m => m.teacher.equals(user2._id)).length;
    
    if (user1Teaching > 0 && user2Teaching > 0) {
      score = Math.min(score * 1.2, maxScore); // 20% bonus
    }
  }
  
  return {
    score: Math.min(Math.round(score), maxScore),
    matches,
    matchCount,
    isBidirectional: matches.some(m => m.teacher.equals(user1._id)) && 
                     matches.some(m => m.teacher.equals(user2._id))
  };
};

/**
 * Calculate experience level compatibility (0-20 points)
 */
export const calculateExperienceMatch = (user1, user2) => {
  const maxScore = 20;
  const levelValues = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
    expert: 4
  };
  
  let compatibilityScore = 0;
  let totalChecks = 0;
  
  const user1CanTeach = user1.skillsOffered || [];
  const user2WantsToLearn = user2.skillsWanted || [];
  const user2CanTeach = user2.skillsOffered || [];
  const user1WantsToLearn = user1.skillsWanted || [];
  
  // Check user1 teaching user2
  user2WantsToLearn.forEach(wanted => {
    const matchingSkill = user1CanTeach.find(
      offered => offered.name.toLowerCase() === wanted.name.toLowerCase()
    );
    
    if (matchingSkill) {
      totalChecks++;
      const teacherLevel = levelValues[matchingSkill.experienceLevel] || 0;
      const learnerDesired = levelValues[wanted.desiredLevel] || 0;
      
      if (teacherLevel >= learnerDesired) {
        compatibilityScore += 1;
      } else {
        compatibilityScore += 0.5; // Partial credit
      }
    }
  });
  
  // Check user2 teaching user1
  user1WantsToLearn.forEach(wanted => {
    const matchingSkill = user2CanTeach.find(
      offered => offered.name.toLowerCase() === wanted.name.toLowerCase()
    );
    
    if (matchingSkill) {
      totalChecks++;
      const teacherLevel = levelValues[matchingSkill.experienceLevel] || 0;
      const learnerDesired = levelValues[wanted.desiredLevel] || 0;
      
      if (teacherLevel >= learnerDesired) {
        compatibilityScore += 1;
      } else {
        compatibilityScore += 0.5;
      }
    }
  });
  
  const score = totalChecks > 0 ? (compatibilityScore / totalChecks) * maxScore : 0;
  
  return {
    score: Math.round(score),
    compatibilityScore,
    totalChecks
  };
};

/**
 * Calculate availability overlap (0-15 points)
 */
export const calculateAvailabilityMatch = (user1, user2) => {
  const maxScore = 15;
  const availability1 = user1.availability || [];
  const availability2 = user2.availability || [];
  
  if (availability1.length === 0 || availability2.length === 0) {
    return { score: 0, overlappingDays: [] };
  }
  
  const overlappingDays = [];
  
  availability1.forEach(day1 => {
    const matchingDay = availability2.find(
      day2 => day2.day.toLowerCase() === day1.day.toLowerCase()
    );
    
    if (matchingDay && day1.timeSlots.length > 0 && matchingDay.timeSlots.length > 0) {
      overlappingDays.push(day1.day);
    }
  });
  
  const overlapRatio = overlappingDays.length / 7;
  const score = Math.round(overlapRatio * maxScore);
  
  return {
    score,
    overlappingDays,
    overlapCount: overlappingDays.length
  };
};

/**
 * Calculate location proximity (0-10 points)
 */
export const calculateLocationMatch = (user1, user2) => {
  const maxScore = 10;
  const location1 = (user1.location || '').toLowerCase().trim();
  const location2 = (user2.location || '').toLowerCase().trim();
  
  if (!location1 || !location2) {
    return { score: 0, sameLocation: false };
  }
  
  if (location1 === location2) {
    return { score: maxScore, sameLocation: true };
  }
  
  const location1Parts = location1.split(',').map(p => p.trim());
  const location2Parts = location2.split(',').map(p => p.trim());
  
  const commonParts = location1Parts.filter(part =>
    location2Parts.some(p2 => p2.includes(part) || part.includes(p2))
  );
  
  if (commonParts.length > 0) {
    return { 
      score: Math.round(maxScore * (commonParts.length / Math.max(location1Parts.length, location2Parts.length))),
      sameLocation: false,
      partialMatch: true
    };
  }
  
  return { score: 0, sameLocation: false };
};

/**
 * Calculate user rating factor (0-5 points)
 */
export const calculateRatingMatch = (user1, user2) => {
  const maxScore = 5;
  const avgRating = (user1.rating + user2.rating) / 2;
  
  // Higher average rating = better match
  const score = (avgRating / 5) * maxScore;
  
  return {
    score: Math.round(score),
    avgRating
  };
};

/**
 * ML-based success prediction using historical feedback
 */
export const predictMatchSuccess = async (user1, user2) => {
  try {
    // Get user's successful match patterns
    const successfulMatches = await MatchFeedback.getSuccessfulMatchPatterns(user1._id);
    const dismissedMatches = await MatchFeedback.getDismissalPatterns(user1._id);
    
    if (successfulMatches.length === 0) {
      return {
        successProbability: 0.5, // Neutral prediction for new users
        confidenceScore: 30,
        reason: 'Insufficient historical data'
      };
    }
    
    // Analyze patterns
    let similarityToSuccessful = 0;
    let similarityToDismissed = 0;
    
    // Compare current match to successful patterns
    successfulMatches.forEach(feedback => {
      const matchedUser = feedback.matchedUser;
      
      // Check skill overlap
      const skillOverlap = calculateSkillOverlapScore(user2, matchedUser);
      similarityToSuccessful += skillOverlap;
    });
    
    // Compare to dismissed patterns
    dismissedMatches.forEach(feedback => {
      const matchedUser = feedback.matchedUser;
      const skillOverlap = calculateSkillOverlapScore(user2, matchedUser);
      similarityToDismissed += skillOverlap;
    });
    
    const avgSuccessfulSimilarity = successfulMatches.length > 0 
      ? similarityToSuccessful / successfulMatches.length 
      : 0;
    const avgDismissedSimilarity = dismissedMatches.length > 0 
      ? similarityToDismissed / dismissedMatches.length 
      : 0;
    
    // Calculate probability
    let successProbability = 0.5;
    
    if (avgSuccessfulSimilarity > avgDismissedSimilarity) {
      successProbability = 0.5 + (avgSuccessfulSimilarity / 200);
    } else if (avgDismissedSimilarity > avgSuccessfulSimilarity) {
      successProbability = 0.5 - (avgDismissedSimilarity / 200);
    }
    
    successProbability = Math.max(0.1, Math.min(0.9, successProbability));
    
    const confidenceScore = Math.min(
      100,
      ((successfulMatches.length + dismissedMatches.length) / 10) * 100
    );
    
    let reason = '';
    if (successProbability > 0.7) {
      reason = 'Similar to your previous successful matches';
    } else if (successProbability < 0.3) {
      reason = 'Different from your typical preferences';
    } else {
      reason = 'Moderate match based on your history';
    }
    
    return {
      successProbability,
      confidenceScore: Math.round(confidenceScore),
      reason
    };
  } catch (error) {
    console.error('Error predicting match success:', error);
    return {
      successProbability: 0.5,
      confidenceScore: 30,
      reason: 'Unable to analyze patterns'
    };
  }
};

/**
 * Helper function to calculate skill overlap between two users
 */
const calculateSkillOverlapScore = (user1, user2) => {
  const user1Skills = new Set((user1.skillsOffered || []).map(s => s.name.toLowerCase()));
  const user2Skills = new Set((user2.skillsOffered || []).map(s => s.name.toLowerCase()));
  
  const intersection = new Set([...user1Skills].filter(x => user2Skills.has(x)));
  const union = new Set([...user1Skills, ...user2Skills]);
  
  return union.size > 0 ? (intersection.size / union.size) * 100 : 0;
};

/**
 * Generate match explanation
 */
export const generateMatchExplanation = (matchData) => {
  const reasons = [];
  
  if (matchData.semanticSkillMatch.isBidirectional) {
    reasons.push('You can teach each other');
  } else if (matchData.semanticSkillMatch.matchCount > 0) {
    reasons.push('Skill exchange opportunity');
  }
  
  if (matchData.semanticSkillMatch.score >= 40) {
    reasons.push('Strong skill match');
  }
  
  if (matchData.experienceMatch.score >= 15) {
    reasons.push('Compatible experience levels');
  }
  
  if (matchData.locationMatch.sameLocation) {
    reasons.push('Same location');
  } else if (matchData.locationMatch.partialMatch) {
    reasons.push('Nearby location');
  }
  
  if (matchData.availabilityMatch.overlapCount >= 3) {
    reasons.push('Good availability overlap');
  }
  
  if (matchData.ratingMatch.avgRating >= 4) {
    reasons.push('Highly rated users');
  }
  
  if (matchData.mlPrediction && matchData.mlPrediction.successProbability > 0.7) {
    reasons.push(matchData.mlPrediction.reason);
  }
  
  return reasons.length > 0 ? reasons.join(' • ') : 'Potential match based on your profile';
};

/**
 * Enhanced match calculation with ML
 * Weight distribution:
 * - Semantic Similarity: 50%
 * - Experience Match: 20%
 * - Availability: 15%
 * - Location: 10%
 * - Rating: 5%
 */
export const calculateEnhancedMatchScore = async (user1, user2) => {
  const semanticSkillMatch = calculateSemanticSkillMatch(user1, user2);
  const experienceMatch = calculateExperienceMatch(user1, user2);
  const availabilityMatch = calculateAvailabilityMatch(user1, user2);
  const locationMatch = calculateLocationMatch(user1, user2);
  const ratingMatch = calculateRatingMatch(user1, user2);
  
  // ML prediction
  const mlPrediction = await predictMatchSuccess(user1, user2);
  
  const totalScore = 
    semanticSkillMatch.score +
    experienceMatch.score +
    availabilityMatch.score +
    locationMatch.score +
    ratingMatch.score;
  
  const matchData = {
    semanticSkillMatch,
    experienceMatch,
    availabilityMatch,
    locationMatch,
    ratingMatch,
    mlPrediction
  };
  
  const explanation = generateMatchExplanation(matchData);
  
  // Get common skills
  const commonSkills = new Set();
  semanticSkillMatch.matches.forEach(match => {
    commonSkills.add(match.skill);
  });
  
  return {
    totalScore: Math.round(Math.min(totalScore, 100)),
    scoreBreakdown: {
      semanticSimilarity: semanticSkillMatch.score,
      experienceMatch: experienceMatch.score,
      availabilityOverlap: availabilityMatch.score,
      locationProximity: locationMatch.score,
      userRating: ratingMatch.score
    },
    details: {
      isBidirectional: semanticSkillMatch.isBidirectional,
      matchedSkills: Array.from(commonSkills),
      skillMatches: semanticSkillMatch.matches,
      sameLocation: locationMatch.sameLocation,
      overlappingDays: availabilityMatch.overlappingDays
    },
    mlPrediction: {
      successProbability: mlPrediction.successProbability,
      recommendationReason: mlPrediction.reason
    },
    confidenceScore: mlPrediction.confidenceScore,
    matchExplanation: explanation
  };
};

/**
 * Find best matches with enhanced algorithm
 */
export const findEnhancedMatches = async (currentUser, allUsers, limit = 10) => {
  const matchPromises = allUsers
    .filter(user => user._id.toString() !== currentUser._id.toString())
    .map(async (user) => {
      const matchData = await calculateEnhancedMatchScore(currentUser, user);
      return {
        user,
        matchScore: matchData.totalScore,
        scoreBreakdown: matchData.scoreBreakdown,
        details: matchData.details,
        mlPrediction: matchData.mlPrediction,
        confidenceScore: matchData.confidenceScore,
        matchExplanation: matchData.matchExplanation
      };
    });
  
  const matches = await Promise.all(matchPromises);
  
  return matches
    .filter(match => match.matchScore > 0)
    .sort((a, b) => {
      // Sort by ML prediction first, then by match score
      if (Math.abs(a.mlPrediction.successProbability - b.mlPrediction.successProbability) > 0.2) {
        return b.mlPrediction.successProbability - a.mlPrediction.successProbability;
      }
      return b.matchScore - a.matchScore;
    })
    .slice(0, limit);
};

export default {
  calculateEnhancedMatchScore,
  findEnhancedMatches,
  predictMatchSuccess,
  generateMatchExplanation
};
