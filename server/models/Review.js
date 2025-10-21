import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: [true, 'Session is required']
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reviewer is required']
  },
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reviewee is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be an integer'
    }
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    enum: [
      'helpful',
      'patient',
      'knowledgeable',
      'clear-communicator',
      'well-prepared',
      'punctual',
      'engaging',
      'supportive',
      'professional',
      'responsive'
    ],
    lowercase: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
reviewSchema.index({ session: 1 }, { unique: true }); // One review per session
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ createdAt: -1 });

// Compound index for finding reviews by reviewee and rating
reviewSchema.index({ reviewee: 1, rating: -1 });

// Validation: reviewer and reviewee cannot be the same
reviewSchema.pre('save', function(next) {
  if (this.reviewer.equals(this.reviewee)) {
    next(new Error('Reviewer and reviewee cannot be the same user'));
  } else {
    next();
  }
});

// Static method to get average rating for a user
reviewSchema.statics.getAverageRating = async function(userId) {
  const result = await this.aggregate([
    { $match: { reviewee: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: '$reviewee',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);
  
  return result.length > 0 ? result[0] : { averageRating: 0, totalReviews: 0 };
};

// Static method to get tag statistics for a user
reviewSchema.statics.getTagStats = async function(userId) {
  const result = await this.aggregate([
    { $match: { reviewee: mongoose.Types.ObjectId(userId) } },
    { $unwind: '$tags' },
    {
      $group: {
        _id: '$tags',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);
  
  return result;
};

// Method to check if review is positive
reviewSchema.methods.isPositive = function() {
  return this.rating >= 4;
};

const Review = mongoose.model('Review', reviewSchema);

export default Review;
