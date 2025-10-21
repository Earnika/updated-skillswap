/**
 * Intelligent skill matching algorithm for SkillSwap Network
 */

/**
 * Calculate skill overlap score (0-40 points)
 * Compares what user offers vs what other user wants and vice versa
 */
export const calculateSkillOverlap = (user1, user2) => {
  let score = 0;
  const maxScore = 40;
  
  // Check if user1 can teach what user2 wants
  const user1CanTeach = user1.skillsOffered || [];
  const user2WantsToLearn = user2.skillsWanted || [];
  
  const directMatches1to2 = user1CanTeach.filter(offered =>
    user2WantsToLearn.some(wanted =>
      offered.name.toLowerCase() === wanted.name.toLowerCase()
    )
  );
  
  // Check if user2 can teach what user1 wants
  const user2CanTeach = user2.skillsOffered || [];
  const user1WantsToLearn = user1.skillsWanted || [];
  
  const directMatches2to1 = user2CanTeach.filter(offered =>
    user1WantsToLearn.some(wanted =>
      offered.name.toLowerCase() === wanted.name.toLowerCase()
    )
  );
  
  // Perfect bidirectional match gets full points
  if (directMatches1to2.length > 0 && directMatches2to1.length > 0) {
    score = maxScore;
  }
  // One-way match gets partial points
  else if (directMatches1to2.length > 0 || directMatches2to1.length > 0) {
    const totalMatches = directMatches1to2.length + directMatches2to1.length;
    score = Math.min(maxScore * 0.6, totalMatches * 8); // Up to 60% for one-way
  }
  
  return {
    score: Math.min(score, maxScore),
    directMatches1to2,
    directMatches2to1,
    isBidirectional: directMatches1to2.length > 0 && directMatches2to1.length > 0
  };
};

/**
 * Calculate experience level compatibility (0-30 points)
 * Teacher should be at or above learner's desired level
 */
export const calculateExperienceLevelCompatibility = (user1, user2) => {
  let score = 0;
  const maxScore = 30;
  
  const levelValues = {
    beginner: 1,
    intermediate: 2,
    advanced: 3,
    expert: 4
  };
  
  let compatibilityCount = 0;
  let totalChecks = 0;
  
  // Check user1 teaching user2
  const user1CanTeach = user1.skillsOffered || [];
  const user2WantsToLearn = user2.skillsWanted || [];
  
  user2WantsToLearn.forEach(wanted => {
    const matchingSkill = user1CanTeach.find(
      offered => offered.name.toLowerCase() === wanted.name.toLowerCase()
    );
    
    if (matchingSkill) {
      totalChecks++;
      const teacherLevel = levelValues[matchingSkill.experienceLevel] || 0;
      const learnerDesired = levelValues[wanted.desiredLevel] || 0;
      
      // Teacher should be at or above desired level
      if (teacherLevel >= learnerDesired) {
        compatibilityCount++;
      }
    }
  });
  
  // Check user2 teaching user1
  const user2CanTeach = user2.skillsOffered || [];
  const user1WantsToLearn = user1.skillsWanted || [];
  
  user1WantsToLearn.forEach(wanted => {
    const matchingSkill = user2CanTeach.find(
      offered => offered.name.toLowerCase() === wanted.name.toLowerCase()
    );
    
    if (matchingSkill) {
      totalChecks++;
      const teacherLevel = levelValues[matchingSkill.experienceLevel] || 0;
      const learnerDesired = levelValues[wanted.desiredLevel] || 0;
      
      if (teacherLevel >= learnerDesired) {
        compatibilityCount++;
      }
    }
  });
  
  if (totalChecks > 0) {
    score = (compatibilityCount / totalChecks) * maxScore;
  }
  
  return {
    score: Math.round(score),
    compatibilityCount,
    totalChecks
  };
};

/**
 * Calculate location proximity score (0-15 points)
 * Same city/region gets higher score
 */
export const calculateLocationProximity = (user1, user2) => {
  const maxScore = 15;
  
  const location1 = (user1.location || '').toLowerCase().trim();
  const location2 = (user2.location || '').toLowerCase().trim();
  
  if (!location1 || !location2) {
    return { score: 0, sameLocation: false };
  }
  
  // Exact match
  if (location1 === location2) {
    return { score: maxScore, sameLocation: true };
  }
  
  // Partial match (same city or state)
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
 * Calculate availability overlap score (0-15 points)
 * More overlapping time slots = higher score
 */
export const calculateAvailabilityOverlap = (user1, user2) => {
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
    
    if (matchingDay) {
      // Check for time slot overlaps
      const hasTimeOverlap = day1.timeSlots.some(slot1 =>
        matchingDay.timeSlots.some(slot2 => {
          // Simple overlap check (can be made more sophisticated)
          return true; // If same day, assume some overlap possible
        })
      );
      
      if (hasTimeOverlap) {
        overlappingDays.push(day1.day);
      }
    }
  });
  
  const overlapRatio = overlappingDays.length / 7; // 7 days in a week
  const score = Math.round(overlapRatio * maxScore);
  
  return {
    score,
    overlappingDays,
    overlapCount: overlappingDays.length
  };
};

/**
 * Calculate overall match score (0-100)
 * Combines all factors with weighted scoring
 */
export const calculateMatchScore = (user1, user2) => {
  const skillOverlap = calculateSkillOverlap(user1, user2);
  const experienceCompatibility = calculateExperienceLevelCompatibility(user1, user2);
  const locationProximity = calculateLocationProximity(user1, user2);
  const availabilityOverlap = calculateAvailabilityOverlap(user1, user2);
  
  const totalScore = 
    skillOverlap.score +
    experienceCompatibility.score +
    locationProximity.score +
    availabilityOverlap.score;
  
  // Get common skills for display
  const commonSkills = new Set();
  
  skillOverlap.directMatches1to2.forEach(skill => {
    commonSkills.add(skill.name);
  });
  
  skillOverlap.directMatches2to1.forEach(skill => {
    commonSkills.add(skill.name);
  });
  
  return {
    totalScore: Math.round(Math.min(totalScore, 100)),
    breakdown: {
      skillOverlap: skillOverlap.score,
      experienceCompatibility: experienceCompatibility.score,
      locationProximity: locationProximity.score,
      availabilityOverlap: availabilityOverlap.score
    },
    details: {
      isBidirectional: skillOverlap.isBidirectional,
      matchedSkills: Array.from(commonSkills),
      user1CanTeach: skillOverlap.directMatches1to2.map(s => s.name),
      user2CanTeach: skillOverlap.directMatches2to1.map(s => s.name),
      sameLocation: locationProximity.sameLocation,
      overlappingDays: availabilityOverlap.overlappingDays
    }
  };
};

/**
 * Find best matches for a user
 * Returns array of users with match scores
 */
export const findBestMatches = (currentUser, allUsers, limit = 10) => {
  const matches = allUsers
    .filter(user => user._id.toString() !== currentUser._id.toString())
    .map(user => {
      const matchData = calculateMatchScore(currentUser, user);
      return {
        user,
        matchScore: matchData.totalScore,
        breakdown: matchData.breakdown,
        details: matchData.details
      };
    })
    .filter(match => match.matchScore > 0) // Only include users with some compatibility
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
  
  return matches;
};
