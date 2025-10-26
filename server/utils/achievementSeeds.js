/**
 * Achievement definitions for seeding the database
 */

export const ACHIEVEMENT_SEEDS = [
  // TEACHING ACHIEVEMENTS
  {
    name: 'First Teacher',
    description: 'Complete your first teaching session',
    icon: '🎓',
    category: 'teaching',
    requirement: {
      type: 'session_count',
      count: 1,
      condition: 'teaching'
    },
    points: 25,
    rarity: 'common',
    order: 1
  },
  {
    name: 'Knowledge Sharer',
    description: 'Teach 10 sessions',
    icon: '📚',
    category: 'teaching',
    requirement: {
      type: 'session_count',
      count: 10,
      condition: 'teaching'
    },
    points: 50,
    rarity: 'common',
    order: 2
  },
  {
    name: 'Expert Educator',
    description: 'Teach 50 sessions',
    icon: '👨‍🏫',
    category: 'teaching',
    requirement: {
      type: 'session_count',
      count: 50,
      condition: 'teaching'
    },
    points: 150,
    rarity: 'rare',
    order: 3
  },
  {
    name: 'Master Teacher',
    description: 'Teach 100 sessions',
    icon: '🏆',
    category: 'teaching',
    requirement: {
      type: 'session_count',
      count: 100,
      condition: 'teaching'
    },
    points: 300,
    rarity: 'epic',
    order: 4
  },
  {
    name: '5-Star Instructor',
    description: 'Maintain 5-star rating for 10+ sessions',
    icon: '⭐',
    category: 'teaching',
    requirement: {
      type: 'rating',
      count: 10,
      condition: '5-star'
    },
    points: 200,
    rarity: 'epic',
    order: 5
  },

  // LEARNING ACHIEVEMENTS
  {
    name: 'Eager Learner',
    description: 'Complete your first learning session',
    icon: '📖',
    category: 'learning',
    requirement: {
      type: 'session_count',
      count: 1,
      condition: 'learning'
    },
    points: 20,
    rarity: 'common',
    order: 1
  },
  {
    name: 'Skill Collector',
    description: 'Learn 5 different skills',
    icon: '🎯',
    category: 'learning',
    requirement: {
      type: 'skill_count',
      count: 5
    },
    points: 75,
    rarity: 'common',
    order: 2
  },
  {
    name: 'Polymath',
    description: 'Learn 20 different skills',
    icon: '🧠',
    category: 'learning',
    requirement: {
      type: 'skill_count',
      count: 20
    },
    points: 250,
    rarity: 'epic',
    order: 3
  },
  {
    name: 'Dedicated Student',
    description: 'Complete 50 learning sessions',
    icon: '🎓',
    category: 'learning',
    requirement: {
      type: 'session_count',
      count: 50,
      condition: 'learning'
    },
    points: 150,
    rarity: 'rare',
    order: 4
  },
  {
    name: 'Lifelong Learner',
    description: 'Complete 100 learning sessions',
    icon: '📚',
    category: 'learning',
    requirement: {
      type: 'session_count',
      count: 100,
      condition: 'learning'
    },
    points: 300,
    rarity: 'epic',
    order: 5
  },

  // SOCIAL ACHIEVEMENTS
  {
    name: 'Networker',
    description: 'Connect with 10 people',
    icon: '🤝',
    category: 'social',
    requirement: {
      type: 'connection_count',
      count: 10
    },
    points: 50,
    rarity: 'common',
    order: 1
  },
  {
    name: 'Community Builder',
    description: 'Connect with 50 people',
    icon: '👥',
    category: 'social',
    requirement: {
      type: 'connection_count',
      count: 50
    },
    points: 150,
    rarity: 'rare',
    order: 2
  },
  {
    name: 'Social Butterfly',
    description: 'Connect with 100 people',
    icon: '🦋',
    category: 'social',
    requirement: {
      type: 'connection_count',
      count: 100
    },
    points: 300,
    rarity: 'epic',
    order: 3
  },
  {
    name: 'Helpful Reviewer',
    description: 'Leave 25 reviews',
    icon: '✍️',
    category: 'social',
    requirement: {
      type: 'review_count',
      count: 25
    },
    points: 100,
    rarity: 'rare',
    order: 4
  },
  {
    name: 'Feedback Champion',
    description: 'Leave 100 reviews',
    icon: '💬',
    category: 'social',
    requirement: {
      type: 'review_count',
      count: 100
    },
    points: 250,
    rarity: 'epic',
    order: 5
  },

  // MILESTONE ACHIEVEMENTS
  {
    name: 'Profile Complete',
    description: 'Fill out 100% of your profile',
    icon: '✅',
    category: 'milestone',
    requirement: {
      type: 'profile_complete',
      count: 100
    },
    points: 50,
    rarity: 'common',
    order: 1
  },
  {
    name: 'Early Adopter',
    description: 'Join in the first month',
    icon: '🚀',
    category: 'milestone',
    requirement: {
      type: 'custom',
      count: 1
    },
    points: 100,
    rarity: 'rare',
    order: 2
  },
  {
    name: 'Credit Master',
    description: 'Earn 100 credits',
    icon: '💰',
    category: 'milestone',
    requirement: {
      type: 'credit_count',
      count: 100
    },
    points: 200,
    rarity: 'epic',
    order: 3
  },
  {
    name: 'Balanced Trader',
    description: 'Equal teaching and learning sessions (10+ each)',
    icon: '⚖️',
    category: 'milestone',
    requirement: {
      type: 'custom',
      count: 10
    },
    points: 150,
    rarity: 'rare',
    order: 4
  },
  {
    name: 'Week Warrior',
    description: 'Maintain a 7-day login streak',
    icon: '🔥',
    category: 'milestone',
    requirement: {
      type: 'streak',
      count: 7
    },
    points: 75,
    rarity: 'common',
    order: 5
  },
  {
    name: 'Streak Master',
    description: 'Maintain a 30-day login streak',
    icon: '🔥',
    category: 'milestone',
    requirement: {
      type: 'streak',
      count: 30
    },
    points: 250,
    rarity: 'epic',
    order: 6
  },
  {
    name: 'Consistency King',
    description: 'Maintain a 100-day login streak',
    icon: '👑',
    category: 'milestone',
    requirement: {
      type: 'streak',
      count: 100
    },
    points: 500,
    rarity: 'legendary',
    order: 7
  },

  // SPECIAL ACHIEVEMENTS
  {
    name: 'First Connection',
    description: 'Make your first connection',
    icon: '🎉',
    category: 'special',
    requirement: {
      type: 'connection_count',
      count: 1
    },
    points: 10,
    rarity: 'common',
    order: 1
  },
  {
    name: 'Perfect Score',
    description: 'Receive your first 5-star review',
    icon: '🌟',
    category: 'special',
    requirement: {
      type: 'rating',
      count: 1,
      condition: '5-star'
    },
    points: 50,
    rarity: 'common',
    order: 2
  },
  {
    name: 'Renaissance Person',
    description: 'Have skills in 3 different categories',
    icon: '🎨',
    category: 'special',
    requirement: {
      type: 'custom',
      count: 3
    },
    points: 100,
    rarity: 'rare',
    order: 3
  }
];

/**
 * Seed achievements into database
 */
export const seedAchievements = async (Achievement) => {
  try {
    console.log('Seeding achievements...');
    
    for (const achievementData of ACHIEVEMENT_SEEDS) {
      await Achievement.findOneAndUpdate(
        { name: achievementData.name },
        achievementData,
        { upsert: true, new: true }
      );
    }
    
    console.log(`✅ Seeded ${ACHIEVEMENT_SEEDS.length} achievements`);
    return true;
  } catch (error) {
    console.error('Error seeding achievements:', error);
    throw error;
  }
};

export default {
  ACHIEVEMENT_SEEDS,
  seedAchievements
};
