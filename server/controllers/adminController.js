import User from '../models/User.js';
import Session from '../models/Session.js';
import Transaction from '../models/Transaction.js';
import Review from '../models/Review.js';
import mongoose from 'mongoose';

// Get platform statistics
export const getStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalSessions,
      completedSessions,
      totalCredits,
      avgRating,
      recentUsers,
      recentSessions
    ] = await Promise.all([
      User.countDocuments(),
      Session.countDocuments(),
      Session.countDocuments({ status: 'completed' }),
      User.aggregate([
        { $group: { _id: null, total: { $sum: '$skillCredits' } } }
      ]),
      User.aggregate([
        { $match: { rating: { $gt: 0 } } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ]),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt'),
      Session.find().sort({ createdAt: -1 }).limit(5)
        .populate('student', 'name')
        .populate('teacher', 'name')
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalSessions,
        completedSessions,
        totalCredits: totalCredits[0]?.total || 0,
        avgRating: avgRating[0]?.avgRating || 0,
        recentUsers,
        recentSessions
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// Get all users with filters
export const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      isBlocked,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Blocked filter
    if (isBlocked !== undefined) {
      query.isBlocked = isBlocked === 'true';
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Get single user details
export const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's sessions
    const sessions = await Session.find({
      $or: [{ student: id }, { teacher: id }]
    }).limit(10).sort({ createdAt: -1 });

    // Get user's transactions
    const transactions = await Transaction.find({ user: id })
      .limit(10)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        user,
        sessions,
        transactions
      }
    });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message
    });
  }
};

// Block user
export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Cannot block admin users'
      });
    }

    user.isBlocked = true;
    user.blockedAt = new Date();
    user.blockedReason = reason || 'Blocked by admin';
    await user.save();

    res.json({
      success: true,
      message: 'User blocked successfully',
      data: user
    });
  } catch (error) {
    console.error('Error blocking user:', error);
    res.status(500).json({
      success: false,
      message: 'Error blocking user',
      error: error.message
    });
  }
};

// Unblock user
export const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isBlocked = false;
    user.blockedAt = undefined;
    user.blockedReason = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'User unblocked successfully',
      data: user
    });
  } catch (error) {
    console.error('Error unblocking user:', error);
    res.status(500).json({
      success: false,
      message: 'Error unblocking user',
      error: error.message
    });
  }
};

// Delete user permanently
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete yourself'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Delete user and related data
    await Promise.all([
      User.findByIdAndDelete(id),
      Session.deleteMany({ $or: [{ student: id }, { teacher: id }] }),
      Transaction.deleteMany({ user: id }),
      Review.deleteMany({ $or: [{ reviewer: id }, { reviewee: id }] })
    ]);

    res.json({
      success: true,
      message: 'User and all related data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// Get all sessions
export const getAllSessions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    const sessions = await Session.find(query)
      .populate('student', 'name email')
      .populate('teacher', 'name email')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Session.countDocuments(query);

    res.json({
      success: true,
      data: sessions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sessions',
      error: error.message
    });
  }
};

// Get activity feed
export const getActivityFeed = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const [recentUsers, recentSessions, recentTransactions] = await Promise.all([
      User.find()
        .select('name email createdAt')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit) / 3),
      Session.find()
        .populate('student', 'name')
        .populate('teacher', 'name')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit) / 3),
      Transaction.find()
        .populate('user', 'name')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit) / 3)
    ]);

    // Combine and sort by date
    const activities = [
      ...recentUsers.map(u => ({
        type: 'user_joined',
        data: u,
        timestamp: u.createdAt
      })),
      ...recentSessions.map(s => ({
        type: 'session_created',
        data: s,
        timestamp: s.createdAt
      })),
      ...recentTransactions.map(t => ({
        type: 'transaction',
        data: t,
        timestamp: t.createdAt
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, parseInt(limit));

    res.json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error('Error fetching activity feed:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching activity feed',
      error: error.message
    });
  }
};

// Make user admin
export const makeAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isAdmin = true;
    await user.save();

    res.json({
      success: true,
      message: 'User granted admin privileges',
      data: user
    });
  } catch (error) {
    console.error('Error making user admin:', error);
    res.status(500).json({
      success: false,
      message: 'Error granting admin privileges',
      error: error.message
    });
  }
};

// Remove admin privileges
export const removeAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own admin privileges'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isAdmin = false;
    await user.save();

    res.json({
      success: true,
      message: 'Admin privileges removed',
      data: user
    });
  } catch (error) {
    console.error('Error removing admin privileges:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing admin privileges',
      error: error.message
    });
  }
};
