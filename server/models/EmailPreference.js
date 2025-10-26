import mongoose from 'mongoose';

const emailPreferenceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  
  // Transactional emails (cannot be disabled)
  transactional: {
    sessionRequests: { type: Boolean, default: true },
    sessionAccepted: { type: Boolean, default: true },
    sessionReminders: { type: Boolean, default: true },
    emailVerification: { type: Boolean, default: true },
  },
  
  // Marketing emails (can be disabled)
  marketing: {
    weeklyDigest: { type: Boolean, default: true },
    newMatches: { type: Boolean, default: true },
    reviewRequests: { type: Boolean, default: true },
    achievements: { type: Boolean, default: true },
    tips: { type: Boolean, default: true },
    productUpdates: { type: Boolean, default: true },
  },
  
  // Unsubscribe token for one-click unsubscribe
  unsubscribeToken: {
    type: String,
    unique: true,
    sparse: true
  },
  
  // Complete unsubscribe from all marketing emails
  unsubscribedAll: {
    type: Boolean,
    default: false
  },
  
  unsubscribedAt: {
    type: Date
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Generate unsubscribe token before save
emailPreferenceSchema.pre('save', function(next) {
  if (!this.unsubscribeToken) {
    this.unsubscribeToken = require('crypto').randomBytes(32).toString('hex');
  }
  next();
});

// Static method to get or create preferences
emailPreferenceSchema.statics.getOrCreate = async function(userId) {
  let preferences = await this.findOne({ user: userId });
  
  if (!preferences) {
    preferences = await this.create({ user: userId });
  }
  
  return preferences;
};

// Method to check if email type is enabled
emailPreferenceSchema.methods.isEnabled = function(emailType) {
  // Check if completely unsubscribed
  if (this.unsubscribedAll) {
    return false;
  }
  
  // Check transactional emails
  if (this.transactional[emailType] !== undefined) {
    return this.transactional[emailType];
  }
  
  // Check marketing emails
  if (this.marketing[emailType] !== undefined) {
    return this.marketing[emailType];
  }
  
  return true;
};

// Method to unsubscribe from all marketing emails
emailPreferenceSchema.methods.unsubscribeAll = async function() {
  this.unsubscribedAll = true;
  this.unsubscribedAt = new Date();
  
  // Disable all marketing emails
  Object.keys(this.marketing).forEach(key => {
    this.marketing[key] = false;
  });
  
  await this.save();
};

const EmailPreference = mongoose.model('EmailPreference', emailPreferenceSchema);

export default EmailPreference;
