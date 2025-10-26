import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const skillOfferedSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  experienceLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  embedding: {
    type: [Number],
    select: false // Don't include in queries by default for performance
  }
}, { _id: false });

const skillWantedSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  desiredLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  embedding: {
    type: [Number],
    select: false // Don't include in queries by default for performance
  }
}, { _id: false });

const availabilitySchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true
  },
  timeSlots: [{
    type: String,
    trim: true
  }]
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: 'https://via.placeholder.com/150/cccccc/ffffff?text=User'
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  skillsOffered: [skillOfferedSchema],
  skillsWanted: [skillWantedSchema],
  skillCredits: {
    type: Number,
    default: 5,
    min: [0, 'Skill credits cannot be negative']
  },
  availability: [availabilitySchema],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  },
  preferences: {
    notifications: {
      email: {
        sessionRequests: { type: Boolean, default: true },
        sessionReminders: { type: Boolean, default: true },
        newMatches: { type: Boolean, default: true },
        reviewsReceived: { type: Boolean, default: true },
        platformUpdates: { type: Boolean, default: false }
      },
      inApp: { type: Boolean, default: true }
    },
    privacy: {
      profileVisibility: { 
        type: String, 
        enum: ['public', 'connections', 'private'], 
        default: 'public' 
      },
      showLocation: { type: Boolean, default: true },
      allowSessionRequests: { type: Boolean, default: true }
    },
    language: {
      preferred: { type: String, default: 'en' },
      timezone: { type: String, default: 'UTC' },
      dateFormat: { type: String, default: 'MM/DD/YYYY' }
    }
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  blockedAt: {
    type: Date
  },
  blockedReason: {
    type: String
  },
  gamification: {
    totalPoints: {
      type: Number,
      default: 0,
      min: 0
    },
    level: {
      type: String,
      enum: ['Novice', 'Learner', 'Contributor', 'Expert', 'Master', 'Legend'],
      default: 'Novice'
    },
    levelNumber: {
      type: Number,
      default: 1,
      min: 1
    },
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastLoginDate: { type: Date }
    },
    stats: {
      sessionsCompleted: { type: Number, default: 0 },
      sessionsTeaching: { type: Number, default: 0 },
      sessionsLearning: { type: Number, default: 0 },
      connectionsCount: { type: Number, default: 0 },
      reviewsGiven: { type: Number, default: 0 },
      fiveStarReviews: { type: Number, default: 0 }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ 'skillsOffered.name': 1 });
userSchema.index({ 'skillsOffered.category': 1 });
userSchema.index({ 'skillsWanted.name': 1 });
userSchema.index({ 'skillsWanted.category': 1 });
userSchema.index({ location: 1 });
userSchema.index({ rating: -1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update rating
userSchema.methods.updateRating = function(newRating) {
  const totalRating = this.rating * this.totalReviews;
  this.totalReviews += 1;
  this.rating = (totalRating + newRating) / this.totalReviews;
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
