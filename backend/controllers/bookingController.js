const Booking = require('../models/Booking');
const Skill = require('../models/Skill');
const User = require('../models/User');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const { skillId, scheduledDate, duration, notes } = req.body;

    // Get skill details
    const skill = await Skill.findById(skillId).populate('provider');

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    // Check if user is trying to book their own skill
    if (skill.provider._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot book your own skill',
      });
    }

    // Calculate credits needed
    const creditsNeeded = Math.ceil((duration / 60) * skill.creditsPerHour);

    // Check if user has enough credits
    const requester = await User.findById(req.user._id);
    if (requester.timeCredits < creditsNeeded) {
      return res.status(400).json({
        success: false,
        message: `Insufficient time credits. You need ${creditsNeeded} credits but have ${requester.timeCredits}`,
      });
    }

    // Create booking
    const booking = await Booking.create({
      skill: skillId,
      provider: skill.provider._id,
      requester: req.user._id,
      scheduledDate,
      duration,
      creditsUsed: creditsNeeded,
      notes,
    });

    // Populate booking details
    await booking.populate([
      { path: 'skill', select: 'title category' },
      { path: 'provider', select: 'name email avatar' },
      { path: 'requester', select: 'name email avatar' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all bookings for logged in user
// @route   GET /api/bookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const { status, type = 'all', page = 1, limit = 10 } = req.query;

    let query = {};

    // Filter by type (requested, provided, or all)
    if (type === 'requested') {
      query.requester = req.user._id;
    } else if (type === 'provided') {
      query.provider = req.user._id;
    } else {
      query.$or = [{ requester: req.user._id }, { provider: req.user._id }];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('skill', 'title category')
      .populate('provider', 'name avatar')
      .populate('requester', 'name avatar')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ scheduledDate: -1 });

    const count = await Booking.countDocuments(query);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalBookings: count,
        hasMore: page * limit < count,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('skill', 'title description category')
      .populate('provider', 'name email avatar location')
      .populate('requester', 'name email avatar location');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is part of the booking
    if (
      booking.provider._id.toString() !== req.user._id.toString() &&
      booking.requester._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Private
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, cancellationReason } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check authorization
    const isProvider = booking.provider.toString() === req.user._id.toString();
    const isRequester = booking.requester.toString() === req.user._id.toString();

    if (!isProvider && !isRequester) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking',
      });
    }

    // Handle status transitions
    if (status === 'confirmed' && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'Only the provider can confirm bookings',
      });
    }

    if (status === 'completed') {
      if (!isProvider) {
        return res.status(403).json({
          success: false,
          message: 'Only the provider can mark bookings as completed',
        });
      }

      // Transfer credits
      await User.findByIdAndUpdate(booking.requester, {
        $inc: { timeCredits: -booking.creditsUsed },
      });

      await User.findByIdAndUpdate(booking.provider, {
        $inc: { timeCredits: booking.creditsUsed },
      });
    }

    if (status === 'cancelled') {
      booking.cancellationReason = cancellationReason;
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add review to booking
// @route   POST /api/bookings/:id/review
// @access  Private
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Only requester can review
    if (booking.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the requester can add a review',
      });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only review completed bookings',
      });
    }

    // Check if already reviewed
    if (booking.review && booking.review.rating) {
      return res.status(400).json({
        success: false,
        message: 'Booking already reviewed',
      });
    }

    booking.review = {
      rating,
      comment,
      createdAt: Date.now(),
    };

    await booking.save();

    // Update provider's rating
    const provider = await User.findById(booking.provider);
    const newReviewCount = provider.reviewCount + 1;
    const newRating = ((provider.rating * provider.reviewCount) + rating) / newReviewCount;

    provider.rating = newRating;
    provider.reviewCount = newReviewCount;
    await provider.save();

    // Update skill rating
    const skill = await Skill.findById(booking.skill);
    const skillNewReviewCount = skill.reviewCount + 1;
    const skillNewRating = ((skill.rating * skill.reviewCount) + rating) / skillNewReviewCount;

    skill.rating = skillNewRating;
    skill.reviewCount = skillNewReviewCount;
    await skill.save();

    res.status(200).json({
      success: true,
      message: 'Review added successfully',
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
