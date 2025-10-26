const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Please provide a scheduled date'],
    },
    duration: {
      type: Number,
      required: [true, 'Please provide duration in minutes'],
      min: 15,
    },
    creditsUsed: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    startTime: {
      type: Date,
      // Alias for scheduledDate for clarity
      get: function() {
        return this.scheduledDate;
      }
    },
    meetingLink: {
      type: String,
    },
    videoRoomId: {
      type: String,
      // Generated when session is accepted
    },
    actualDuration: {
      type: Number,
      // Actual duration of the video call in minutes
    },
    recordingUrl: {
      type: String,
      // URL to session recording if enabled
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    review: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: {
        type: String,
        maxlength: 500,
      },
      createdAt: Date,
    },
    cancellationReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance optimization
bookingSchema.index({ provider: 1, status: 1 });
bookingSchema.index({ requester: 1, status: 1 });
bookingSchema.index({ scheduledDate: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ provider: 1, scheduledDate: 1 });
bookingSchema.index({ requester: 1, scheduledDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
