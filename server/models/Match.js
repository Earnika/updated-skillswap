import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema({
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User1 is required']
  },
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User2 is required']
  },
  matchScore: {
    type: Number,
    required: [true, 'Match score is required'],
    min: [0, 'Match score cannot be less than 0'],
    max: [100, 'Match score cannot exceed 100'],
    default: 0
  },
  scoreBreakdown: {
    semanticSimilarity: { type: Number, default: 0 },
    experienceMatch: { type: Number, default: 0 },
    availabilityOverlap: { type: Number, default: 0 },
    locationProximity: { type: Number, default: 0 },
    userRating: { type: Number, default: 0 }
  },
  commonSkills: [{
    type: String,
    trim: true
  }],
  matchExplanation: {
    type: String,
    trim: true
  },
  confidenceScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  mlPrediction: {
    successProbability: { type: Number, min: 0, max: 1 },
    recommendationReason: { type: String }
  },
  status: {
    type: String,
    enum: {
      values: ['suggested', 'connected', 'inactive'],
      message: '{VALUE} is not a valid status'
    },
    default: 'suggested'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
matchSchema.index({ user1: 1, user2: 1 }, { unique: true }); // Prevent duplicate matches
matchSchema.index({ user1: 1, status: 1 });
matchSchema.index({ user2: 1, status: 1 });
matchSchema.index({ matchScore: -1 });
matchSchema.index({ status: 1 });
matchSchema.index({ createdAt: -1 });

// Compound index for finding matches by score and status
matchSchema.index({ matchScore: -1, status: 1 });

// Validation: user1 and user2 cannot be the same
matchSchema.pre('save', function(next) {
  if (this.user1.equals(this.user2)) {
    next(new Error('Cannot create a match with the same user'));
  }
  
  // Ensure user1 is always "less than" user2 to prevent duplicates (A-B vs B-A)
  if (this.user1.toString() > this.user2.toString()) {
    [this.user1, this.user2] = [this.user2, this.user1];
  }
  
  next();
});

// Static method to find or create a match
matchSchema.statics.findOrCreate = async function(userId1, userId2, matchData) {
  const [smallerId, largerId] = [userId1, userId2].sort();
  
  let match = await this.findOne({
    user1: smallerId,
    user2: largerId
  });
  
  if (!match) {
    match = await this.create({
      user1: smallerId,
      user2: largerId,
      ...matchData
    });
  }
  
  return match;
};

// Static method to get top matches for a user
matchSchema.statics.getTopMatches = async function(userId, limit = 10) {
  return await this.find({
    $or: [{ user1: userId }, { user2: userId }],
    status: 'suggested'
  })
    .sort({ matchScore: -1 })
    .limit(limit)
    .populate('user1 user2', 'name avatar skillsOffered skillsWanted rating');
};

// Method to check if match is active
matchSchema.methods.isActive = function() {
  return this.status === 'connected';
};

// Method to get the other user in the match
matchSchema.methods.getOtherUser = function(currentUserId) {
  return this.user1.equals(currentUserId) ? this.user2 : this.user1;
};

// Virtual for match quality description
matchSchema.virtual('matchQuality').get(function() {
  if (this.matchScore >= 80) return 'excellent';
  if (this.matchScore >= 60) return 'good';
  if (this.matchScore >= 40) return 'fair';
  return 'low';
});

const Match = mongoose.model('Match', matchSchema);

export default Match;
