const Skill = require('../models/Skill');
const User = require('../models/User');
const { invalidateCache } = require('../middleware/cache');

// @desc    Create a new skill
// @route   POST /api/skills
// @access  Private
exports.createSkill = async (req, res) => {
  try {
    const { title, description, category, timePerSession, availability, tags, level } = req.body;

    const skill = await Skill.create({
      title,
      description,
      category,
      timePerSession,
      availability,
      tags,
      level,
      provider: req.user._id,
    });

    // Add skill to user's skillsOffered
    await User.findByIdAndUpdate(req.user._id, {
      $push: { skillsOffered: skill._id },
    });

    // Invalidate cache
    await invalidateCache('cache:/api/skills*');
    await invalidateCache(`cache:/api/users/${req.user._id}`);

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all skills
// @route   GET /api/skills
// @access  Public
exports.getSkills = async (req, res) => {
  try {
    const { search, category, level, page = 1, limit = 10 } = req.query;

    const query = { isActive: true };

    // Search by title, description, or tags
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by level
    if (level) {
      query.level = level;
    }

    const skills = await Skill.find(query)
      .populate('provider', 'name avatar location rating')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await Skill.countDocuments(query);

    res.status(200).json({
      success: true,
      data: skills,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalSkills: count,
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

// @desc    Get skill by ID
// @route   GET /api/skills/:id
// @access  Public
exports.getSkillById = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id)
      .populate('provider', 'name avatar location rating reviewCount bio');

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    res.status(200).json({
      success: true,
      data: skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update skill
// @route   PUT /api/skills/:id
// @access  Private
exports.updateSkill = async (req, res) => {
  try {
    let skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    // Check if user is the skill provider
    if (skill.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this skill',
      });
    }

    skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Invalidate cache
    await invalidateCache('cache:/api/skills*');
    await invalidateCache(`cache:/api/users/${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete skill
// @route   DELETE /api/skills/:id
// @access  Private
exports.deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    // Check if user is the skill provider
    if (skill.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this skill',
      });
    }

    await skill.deleteOne();

    // Remove skill from user's skillsOffered
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { skillsOffered: skill._id },
    });

    // Invalidate cache
    await invalidateCache('cache:/api/skills*');
    await invalidateCache(`cache:/api/users/${req.user._id}`);

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get skills by provider
// @route   GET /api/skills/provider/:userId
// @access  Public
exports.getSkillsByProvider = async (req, res) => {
  try {
    const skills = await Skill.find({
      provider: req.params.userId,
      isActive: true,
    }).populate('provider', 'name avatar rating');

    res.status(200).json({
      success: true,
      data: skills,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
