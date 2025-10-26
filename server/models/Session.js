import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Teacher is required']
  },
  learner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Learner is required']
  },
  skill: {
    type: String,
    required: [true, 'Skill is required'],
    trim: true
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Scheduled date must be in the future'
    }
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [15, 'Duration must be at least 15 minutes'],
    max: [240, 'Duration cannot exceed 240 minutes'],
    default: 60
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'accepted', 'completed', 'cancelled'],
      message: '{VALUE} is not a valid status'
    },
    default: 'pending'
  },
  meetingLink: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+/, 'Please provide a valid URL']
  },
  videoRoomId: {
    type: String,
    trim: true
  },
  videoCallStarted: {
    type: Date
  },
  videoCallEnded: {
    type: Date
  },
  actualDuration: {
    type: Number,
    min: [0, 'Actual duration cannot be negative']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  creditsUsed: {
    type: Number,
    default: 1,
    min: [0, 'Credits used cannot be negative'],
    max: [10, 'Credits used cannot exceed 10']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
sessionSchema.index({ teacher: 1, status: 1 });
sessionSchema.index({ learner: 1, status: 1 });
sessionSchema.index({ scheduledDate: 1 });
sessionSchema.index({ status: 1 });
sessionSchema.index({ createdAt: -1 });

// Compound index for finding sessions between two users
sessionSchema.index({ teacher: 1, learner: 1 });

// Validation: teacher and learner cannot be the same
sessionSchema.pre('save', function(next) {
  if (this.teacher.equals(this.learner)) {
    next(new Error('Teacher and learner cannot be the same user'));
  } else {
    next();
  }
});

// Virtual for session duration in hours
sessionSchema.virtual('durationInHours').get(function() {
  return this.duration / 60;
});

// Method to check if session is upcoming
sessionSchema.methods.isUpcoming = function() {
  return this.scheduledDate > new Date() && this.status === 'accepted';
};

// Method to check if session can be cancelled
sessionSchema.methods.canBeCancelled = function() {
  const hoursUntilSession = (this.scheduledDate - new Date()) / (1000 * 60 * 60);
  return hoursUntilSession > 24 && ['pending', 'accepted'].includes(this.status);
};

const Session = mongoose.model('Session', sessionSchema);

export default Session;
