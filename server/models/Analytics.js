import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily',
    index: true
  },
  metrics: {
    // User metrics
    totalUsers: { type: Number, default: 0 },
    newUsers: { type: Number, default: 0 },
    activeUsers: { type: Number, default: 0 }, // DAU
    profileCompletions: { type: Number, default: 0 },
    
    // Session metrics
    sessionsCreated: { type: Number, default: 0 },
    sessionsCompleted: { type: Number, default: 0 },
    sessionsCancelled: { type: Number, default: 0 },
    averageSessionRating: { type: Number, default: 0 },
    totalSessionMinutes: { type: Number, default: 0 },
    
    // Match metrics
    matchesCreated: { type: Number, default: 0 },
    matchesConnected: { type: Number, default: 0 },
    matchSuccessRate: { type: Number, default: 0 },
    
    // Credit metrics
    creditsEarned: { type: Number, default: 0 },
    creditsSpent: { type: Number, default: 0 },
    
    // Review metrics
    reviewsSubmitted: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    
    // Engagement metrics
    averageSessionsPerUser: { type: Number, default: 0 },
    retentionRate: { type: Number, default: 0 },
  },
  
  // Popular skills
  topSkills: [{
    skill: String,
    count: Number
  }],
  
  // Skill categories
  skillCategories: [{
    category: String,
    sessionsCount: Number
  }],
  
  // Conversion funnel
  funnel: {
    registered: { type: Number, default: 0 },
    profileComplete: { type: Number, default: 0 },
    firstMatch: { type: Number, default: 0 },
    firstSession: { type: Number, default: 0 },
  },
  
  // Geographic data
  topLocations: [{
    location: String,
    userCount: Number
  }],
  
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
analyticsSchema.index({ date: 1, type: 1 }, { unique: true });
analyticsSchema.index({ createdAt: -1 });

// Static method to get analytics for date range
analyticsSchema.statics.getAnalytics = async function(startDate, endDate, type = 'daily') {
  return await this.find({
    date: { $gte: startDate, $lte: endDate },
    type
  }).sort({ date: 1 });
};

// Static method to get latest analytics
analyticsSchema.statics.getLatest = async function(type = 'daily') {
  return await this.findOne({ type }).sort({ date: -1 });
};

// Static method to aggregate metrics
analyticsSchema.statics.aggregateMetrics = async function(startDate, endDate) {
  const analytics = await this.find({
    date: { $gte: startDate, $lte: endDate },
    type: 'daily'
  });

  if (analytics.length === 0) {
    return null;
  }

  const aggregated = {
    totalUsers: 0,
    newUsers: 0,
    activeUsers: 0,
    sessionsCreated: 0,
    sessionsCompleted: 0,
    matchesCreated: 0,
    matchesConnected: 0,
    creditsEarned: 0,
    creditsSpent: 0,
    reviewsSubmitted: 0,
  };

  analytics.forEach(day => {
    Object.keys(aggregated).forEach(key => {
      if (key === 'totalUsers') {
        aggregated[key] = Math.max(aggregated[key], day.metrics[key] || 0);
      } else {
        aggregated[key] += day.metrics[key] || 0;
      }
    });
  });

  return aggregated;
};

const Analytics = mongoose.model('Analytics', analyticsSchema);

export default Analytics;
