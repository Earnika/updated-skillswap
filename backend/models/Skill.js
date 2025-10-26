const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a skill title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: 1000,
    },
    category: {
      type: String,
      required: [true, 'Please provide a category'],
      enum: [
        'Programming',
        'Design',
        'Writing',
        'Music',
        'Language',
        'Cooking',
        'Fitness',
        'Photography',
        'Marketing',
        'Business',
        'Crafts',
        'Other',
      ],
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    timePerSession: {
      type: Number,
      required: [true, 'Please specify time per session in minutes'],
      min: 15,
    },
    creditsPerHour: {
      type: Number,
      default: 1, // 1 credit = 1 hour
    },
    availability: [
      {
        day: {
          type: String,
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        },
        startTime: String,
        endTime: String,
      },
    ],
    tags: [
      {
        type: String,
      },
    ],
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance optimization
skillSchema.index({ title: 'text', description: 'text', tags: 'text' });
skillSchema.index({ provider: 1 });
skillSchema.index({ category: 1 });
skillSchema.index({ level: 1 });
skillSchema.index({ isActive: 1 });
skillSchema.index({ rating: -1 });
skillSchema.index({ createdAt: -1 });
skillSchema.index({ category: 1, level: 1, isActive: 1 });

module.exports = mongoose.model('Skill', skillSchema);
