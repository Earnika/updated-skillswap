const User = require('../models/User');
const Skill = require('../models/Skill');

// Full-text search for users
const searchUsers = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    // Search by name, bio, skills
    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
        { skillsOffered: { $elemMatch: { $regex: q, $options: 'i' } } },
        { skillsWanted: { $elemMatch: { $regex: q, $options: 'i' } } }
      ]
    })
      .select('name avatar location rating reviewCount skillsOffered')
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error searching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching users',
      error: error.message
    });
  }
};

// Autocomplete for skills
const searchSkills = async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const skills = await Skill.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ]
    })
      .populate('provider', 'name avatar rating')
      .limit(parseInt(limit))
      .sort({ rating: -1 });

    res.json({
      success: true,
      data: skills
    });
  } catch (error) {
    console.error('Error searching skills:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching skills',
      error: error.message
    });
  }
};

// Explore skills by category
const exploreSkills = async (req, res) => {
  try {
    const { category, page = 1, limit = 12 } = req.query;

    const query = category ? { category } : {};

    const skills = await Skill.find(query)
      .populate('provider', 'name avatar rating reviewCount')
      .sort({ rating: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Skill.countDocuments(query);

    // Get categories with counts
    const categories = await Skill.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: skills,
      categories: categories.map(c => ({ name: c._id, count: c.count })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error exploring skills:', error);
    res.status(500).json({
      success: false,
      message: 'Error exploring skills',
      error: error.message
    });
  }
};

// Get trending skills (most popular currently)
const trendingSkills = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get skills with most sessions in last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Aggregate to find most booked skills
    const trending = await Skill.aggregate([
      {
        $lookup: {
          from: 'sessions',
          localField: '_id',
          foreignField: 'skill',
          as: 'sessions'
        }
      },
      {
        $addFields: {
          recentSessions: {
            $size: {
              $filter: {
                input: '$sessions',
                cond: { $gte: ['$$this.createdAt', thirtyDaysAgo] }
              }
            }
          }
        }
      },
      { $sort: { recentSessions: -1, rating: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: 'provider',
          foreignField: '_id',
          as: 'provider'
        }
      },
      { $unwind: '$provider' },
      {
        $project: {
          title: 1,
          description: 1,
          category: 1,
          level: 1,
          rating: 1,
          recentSessions: 1,
          'provider.name': 1,
          'provider.avatar': 1,
          'provider.rating': 1
        }
      }
    ]);

    res.json({
      success: true,
      data: trending
    });
  } catch (error) {
    console.error('Error fetching trending skills:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trending skills',
      error: error.message
    });
  }
};

// Get top teachers (highest rated)
const topTeachers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const teachers = await User.find({
      rating: { $gt: 0 },
      reviewCount: { $gt: 0 }
    })
      .select('name avatar location rating reviewCount skillsOffered')
      .sort({ rating: -1, reviewCount: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: teachers
    });
  } catch (error) {
    console.error('Error fetching top teachers:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching top teachers',
      error: error.message
    });
  }
};

// Get recently joined members
const recentlyJoined = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const users = await User.find()
      .select('name avatar location skillsOffered createdAt')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error fetching recently joined:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recently joined members',
      error: error.message
    });
  }
};

// Global search (combines users and skills)
const globalSearch = async (req, res) => {
  try {
    const { q, limit = 5 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        users: [],
        skills: []
      });
    }

    // Search users
    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
        { skillsOffered: { $elemMatch: { $regex: q, $options: 'i' } } }
      ]
    })
      .select('name avatar location rating skillsOffered')
      .limit(parseInt(limit));

    // Search skills
    const skills = await Skill.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ]
    })
      .populate('provider', 'name avatar')
      .limit(parseInt(limit))
      .sort({ rating: -1 });

    res.json({
      success: true,
      users,
      skills,
      totalResults: users.length + skills.length
    });
  } catch (error) {
    console.error('Error in global search:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing search',
      error: error.message
    });
  }
};

module.exports = {
  searchUsers,
  searchSkills,
  exploreSkills,
  trendingSkills,
  topTeachers,
  recentlyJoined,
  globalSearch
};
