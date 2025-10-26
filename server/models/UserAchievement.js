import mongoose from 'mongoose';

const userAchievementSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  achievement: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Achievement',
    required: [true, 'Achievement is required']
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  currentCount: {
    type: Number,
    default: 0
  },
  isUnlocked: {
    type: Boolean,
    default: false
  },
  unlockedAt: {
    type: Date
  },
  notified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
userAchievementSchema.index({ user: 1, achievement: 1 }, { unique: true });
userAchievementSchema.index({ user: 1, isUnlocked: 1 });
userAchievementSchema.index({ user: 1, 'achievement.category': 1 });

// Pre-save hook to calculate progress
userAchievementSchema.pre('save', async function(next) {
  if (this.isModified('currentCount')) {
    const achievement = await mongoose.model('Achievement').findById(this.achievement);
    if (achievement && achievement.requirement.count > 0) {
      this.progress = Math.min(100, (this.currentCount / achievement.requirement.count) * 100);
      
      // Auto-unlock if progress reaches 100%
      if (this.progress >= 100 && !this.isUnlocked) {
        this.isUnlocked = true;
        this.unlockedAt = new Date();
      }
    }
  }
  next();
});

// Static method to get user's achievements
userAchievementSchema.statics.getUserAchievements = async function(userId, options = {}) {
  const query = { user: userId };
  
  if (options.unlocked !== undefined) {
    query.isUnlocked = options.unlocked;
  }
  
  return await this.find(query)
    .populate('achievement')
    .sort({ unlockedAt: -1, createdAt: -1 });
};

// Static method to get achievement progress
userAchievementSchema.statics.getProgress = async function(userId, achievementId) {
  return await this.findOne({ user: userId, achievement: achievementId });
};

// Static method to unlock achievement
userAchievementSchema.statics.unlockAchievement = async function(userId, achievementId) {
  const userAchievement = await this.findOne({ user: userId, achievement: achievementId });
  
  if (!userAchievement) {
    return await this.create({
      user: userId,
      achievement: achievementId,
      progress: 100,
      isUnlocked: true,
      unlockedAt: new Date()
    });
  }
  
  if (!userAchievement.isUnlocked) {
    userAchievement.isUnlocked = true;
    userAchievement.progress = 100;
    userAchievement.unlockedAt = new Date();
    await userAchievement.save();
  }
  
  return userAchievement;
};

// Static method to update progress
userAchievementSchema.statics.updateProgress = async function(userId, achievementId, count) {
  let userAchievement = await this.findOne({ user: userId, achievement: achievementId });
  
  if (!userAchievement) {
    userAchievement = await this.create({
      user: userId,
      achievement: achievementId,
      currentCount: count
    });
  } else if (!userAchievement.isUnlocked) {
    userAchievement.currentCount = count;
    await userAchievement.save();
  }
  
  return userAchievement;
};

// Static method to get unlocked count
userAchievementSchema.statics.getUnlockedCount = async function(userId) {
  return await this.countDocuments({ user: userId, isUnlocked: true });
};

// Static method to get recent unlocks
userAchievementSchema.statics.getRecentUnlocks = async function(userId, limit = 5) {
  return await this.find({ user: userId, isUnlocked: true })
    .populate('achievement')
    .sort({ unlockedAt: -1 })
    .limit(limit);
};

const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);

export default UserAchievement;
