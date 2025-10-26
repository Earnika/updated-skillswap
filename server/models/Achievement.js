import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Achievement name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Achievement description is required'],
    trim: true
  },
  icon: {
    type: String,
    required: [true, 'Achievement icon is required']
  },
  category: {
    type: String,
    enum: {
      values: ['teaching', 'learning', 'social', 'milestone', 'special'],
      message: '{VALUE} is not a valid category'
    },
    required: [true, 'Achievement category is required']
  },
  requirement: {
    type: {
      type: String,
      enum: ['session_count', 'skill_count', 'connection_count', 'review_count', 'rating', 'profile_complete', 'credit_count', 'streak', 'custom'],
      required: true
    },
    count: {
      type: Number,
      default: 1
    },
    condition: {
      type: String // e.g., "teaching", "learning", "5-star"
    }
  },
  points: {
    type: Number,
    required: [true, 'Achievement points are required'],
    min: [0, 'Points cannot be negative'],
    default: 10
  },
  badge: {
    type: String, // URL to badge image
    default: ''
  },
  rarity: {
    type: String,
    enum: {
      values: ['common', 'rare', 'epic', 'legendary'],
      message: '{VALUE} is not a valid rarity'
    },
    default: 'common'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
achievementSchema.index({ category: 1, order: 1 });
achievementSchema.index({ rarity: 1 });
achievementSchema.index({ isActive: 1 });

// Virtual for rarity color
achievementSchema.virtual('rarityColor').get(function() {
  const colors = {
    common: '#9CA3AF',
    rare: '#3B82F6',
    epic: '#8B5CF6',
    legendary: '#F59E0B'
  };
  return colors[this.rarity] || colors.common;
});

// Static method to get all active achievements
achievementSchema.statics.getActiveAchievements = async function() {
  return await this.find({ isActive: true }).sort({ category: 1, order: 1 });
};

// Static method to get achievements by category
achievementSchema.statics.getByCategory = async function(category) {
  return await this.find({ category, isActive: true }).sort({ order: 1 });
};

const Achievement = mongoose.model('Achievement', achievementSchema);

export default Achievement;
