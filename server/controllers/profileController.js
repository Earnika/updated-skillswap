import User from '../models/User.js';

/**
 * Format user data for public profile (exclude sensitive info)
 */
const formatUserProfile = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    location: user.location,
    skillsOffered: user.skillsOffered,
    skillsWanted: user.skillsWanted,
    availability: user.availability,
    skillCredits: user.skillCredits,
    rating: user.rating,
    totalReviews: user.totalReviews,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

/**
 * @desc    Update skills offered by user
 * @route   PUT /api/profile/skills/offered
 * @access  Private
 */
export const updateSkillsOffered = async (req, res) => {
  try {
    const { skillsOffered } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update skills offered
    user.skillsOffered = skillsOffered;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skills offered updated successfully',
      data: {
        skillsOffered: user.skillsOffered
      }
    });
  } catch (error) {
    console.error('Update skills offered error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating skills offered',
      error: error.message
    });
  }
};

/**
 * @desc    Update skills wanted by user
 * @route   PUT /api/profile/skills/wanted
 * @access  Private
 */
export const updateSkillsWanted = async (req, res) => {
  try {
    const { skillsWanted } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update skills wanted
    user.skillsWanted = skillsWanted;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skills wanted updated successfully',
      data: {
        skillsWanted: user.skillsWanted
      }
    });
  } catch (error) {
    console.error('Update skills wanted error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating skills wanted',
      error: error.message
    });
  }
};

/**
 * @desc    Update user availability schedule
 * @route   PUT /api/profile/availability
 * @access  Private
 */
export const updateAvailability = async (req, res) => {
  try {
    const { availability } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Validate time slots (start time < end time)
    for (const schedule of availability) {
      for (const timeSlot of schedule.timeSlots) {
        const [start, end] = timeSlot.split('-');
        const [startHour, startMin] = start.split(':').map(Number);
        const [endHour, endMin] = end.split(':').map(Number);
        
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;
        
        if (startMinutes >= endMinutes) {
          return res.status(400).json({
            success: false,
            message: `Invalid time slot "${timeSlot}" on ${schedule.day}: start time must be before end time`
          });
        }
      }
    }

    // Update availability
    user.availability = availability;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Availability updated successfully',
      data: {
        availability: user.availability
      }
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating availability',
      error: error.message
    });
  }
};

/**
 * @desc    Get user profile by ID (public)
 * @route   GET /api/profile/:userId
 * @access  Public
 */
export const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user: formatUserProfile(user)
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching user profile',
      error: error.message
    });
  }
};

/**
 * @desc    Upload/update user avatar
 * @route   POST /api/profile/avatar
 * @access  Private
 */
export const uploadAvatar = async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({
        success: false,
        message: 'Avatar URL is required'
      });
    }

    // Validate URL format
    const urlPattern = /^https?:\/\/.+/;
    if (!urlPattern.test(avatar)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid avatar URL format'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.avatar = avatar;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: {
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error uploading avatar',
      error: error.message
    });
  }
};

/**
 * @desc    Search users by skills
 * @route   GET /api/profile/search
 * @access  Public
 */
export const searchUsersBySkills = async (req, res) => {
  try {
    const { skill, category, experienceLevel, location } = req.query;

    // Build query
    const query = {};

    if (skill) {
      query['skillsOffered.name'] = { $regex: skill, $options: 'i' };
    }

    if (category) {
      query['skillsOffered.category'] = { $regex: category, $options: 'i' };
    }

    if (experienceLevel) {
      query['skillsOffered.experienceLevel'] = experienceLevel;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ rating: -1, totalReviews: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users: users.map(formatUserProfile)
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error searching users',
      error: error.message
    });
  }
};

/**
 * @desc    Get all users (with pagination)
 * @route   GET /api/profile/all
 * @access  Public
 */
export const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        users: users.map(formatUserProfile)
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching users',
      error: error.message
    });
  }
};
