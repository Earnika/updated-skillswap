import mongoose from 'mongoose';

const matchFeedbackSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  matchedUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Matched user is required']
  },
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match'
  },
  action: {
    type: String,
    enum: ['viewed', 'connected', 'dismissed', 'session_requested', 'session_completed'],
    required: [true, 'Action is required']
  },
  matchScore: {
    type: Number,
    min: 0,
    max: 100
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters']
    },
    reasons: [{
      type: String,
      enum: [
        'skills_matched',
        'experience_level',
        'location',
        'availability',
        'profile_quality',
        'communication',
        'not_interested',
        'other'
      ]
    }]
  },
  sessionOutcome: {
    completed: {
      type: Boolean
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    wouldRecommend: {
      type: Boolean
    }
  },
  metadata: {
    deviceType: String,
    userAgent: String,
    timeSpent: Number // seconds spent viewing the match
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
matchFeedbackSchema.index({ user: 1, action: 1 });
matchFeedbackSchema.index({ matchedUser: 1 });
matchFeedbackSchema.index({ match: 1 });
matchFeedbackSchema.index({ action: 1, createdAt: -1 });
matchFeedbackSchema.index({ 'sessionOutcome.completed': 1 });

// Compound index for analytics
matchFeedbackSchema.index({ user: 1, action: 1, createdAt: -1 });

// Static method to record feedback
matchFeedbackSchema.statics.recordFeedback = async function(data) {
  return await this.create(data);
};

// Static method to get user's feedback history
matchFeedbackSchema.statics.getUserFeedbackHistory = async function(userId, limit = 50) {
  return await this.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('matchedUser', 'name avatar skillsOffered');
};

// Static method to get successful match patterns
matchFeedbackSchema.statics.getSuccessfulMatchPatterns = async function(userId) {
  const successfulMatches = await this.find({
    user: userId,
    action: 'session_completed',
    'sessionOutcome.completed': true,
    'sessionOutcome.rating': { $gte: 4 }
  }).populate('matchedUser', 'skillsOffered skillsWanted location rating');

  return successfulMatches;
};

// Static method to get dismissal patterns (for learning what NOT to recommend)
matchFeedbackSchema.statics.getDismissalPatterns = async function(userId) {
  return await this.find({
    user: userId,
    action: 'dismissed'
  }).populate('matchedUser', 'skillsOffered skillsWanted location');
};

// Static method to calculate match success rate
matchFeedbackSchema.statics.calculateSuccessRate = async function(userId) {
  const total = await this.countDocuments({
    user: userId,
    action: { $in: ['connected', 'dismissed'] }
  });

  const successful = await this.countDocuments({
    user: userId,
    action: 'connected'
  });

  return total > 0 ? (successful / total) * 100 : 0;
};

// Static method to get aggregate statistics
matchFeedbackSchema.statics.getAggregateStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 },
        avgMatchScore: { $avg: '$matchScore' },
        avgRating: { $avg: '$sessionOutcome.rating' }
      }
    }
  ]);

  return stats;
};

const MatchFeedback = mongoose.model('MatchFeedback', matchFeedbackSchema);

export default MatchFeedback;
