import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

// Internal function to create transaction and update user balance
const createTransaction = async (userId, type, amount, reason, relatedSession = null) => {
  try {
    // Get current user balance
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Calculate new balance
    const newBalance = user.skillCredits + amount;

    // Prevent negative balance for spending
    if (newBalance < 0 && type === 'spent') {
      throw new Error('Insufficient credits');
    }

    // Create transaction
    const transaction = new Transaction({
      user: userId,
      type,
      amount,
      reason,
      relatedSession,
      balanceAfter: newBalance
    });

    await transaction.save();

    // Update user balance
    user.skillCredits = newBalance;
    await user.save();

    return { transaction, newBalance };
  } catch (error) {
    throw error;
  }
};

// Earn credits (after teaching session)
const earnCredits = async (req, res) => {
  try {
    const { amount, reason, sessionId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credit amount'
      });
    }

    const result = await createTransaction(
      req.user.id,
      'earned',
      amount,
      reason || 'Taught session',
      sessionId
    );

    res.json({
      success: true,
      data: result.transaction,
      newBalance: result.newBalance
    });
  } catch (error) {
    console.error('Error earning credits:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error earning credits'
    });
  }
};

// Spend credits (after learning session)
const spendCredits = async (req, res) => {
  try {
    const { amount, reason, sessionId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credit amount'
      });
    }

    const result = await createTransaction(
      req.user.id,
      'spent',
      -amount, // Negative for spending
      reason || 'Learned session',
      sessionId
    );

    res.json({
      success: true,
      data: result.transaction,
      newBalance: result.newBalance
    });
  } catch (error) {
    console.error('Error spending credits:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error spending credits'
    });
  }
};

// Refund credits (if session cancelled)
const refundCredits = async (req, res) => {
  try {
    const { amount, reason, sessionId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credit amount'
      });
    }

    const result = await createTransaction(
      req.user.id,
      'refund',
      amount,
      reason || 'Session cancelled - refund',
      sessionId
    );

    res.json({
      success: true,
      data: result.transaction,
      newBalance: result.newBalance
    });
  } catch (error) {
    console.error('Error refunding credits:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error refunding credits'
    });
  }
};

// Give bonus credits
const giveBonusCredits = async (req, res) => {
  try {
    const { userId, amount, reason } = req.body;

    if (!userId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request'
      });
    }

    const result = await createTransaction(
      userId,
      'bonus',
      amount,
      reason || 'Bonus credits'
    );

    res.json({
      success: true,
      data: result.transaction,
      newBalance: result.newBalance
    });
  } catch (error) {
    console.error('Error giving bonus credits:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error giving bonus credits'
    });
  }
};

// Get transaction history
const getTransactionHistory = async (req, res) => {
  try {
    const { type, startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = { user: req.user.id };

    // Filter by type
    if (type && type !== 'all') {
      query.type = type;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('relatedSession', 'skill dateTime')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Transaction.countDocuments(query);

    // Calculate statistics
    const stats = await Transaction.aggregate([
      { $match: { user: mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: transactions,
      stats: stats.reduce((acc, stat) => {
        acc[stat._id] = { total: stat.total, count: stat.count };
        return acc;
      }, {}),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching transaction history',
      error: error.message
    });
  }
};

// Get current credit balance
const getCreditBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('skillCredits');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      balance: user.skillCredits
    });
  } catch (error) {
    console.error('Error fetching credit balance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching credit balance',
      error: error.message
    });
  }
};

// Get credit statistics (for charts)
const getCreditStats = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get transactions over time
    const transactions = await Transaction.find({
      user: req.user.id,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    // Calculate balance over time
    const balanceOverTime = transactions.map(t => ({
      date: t.createdAt,
      balance: t.balanceAfter,
      amount: t.amount,
      type: t.type
    }));

    // Get totals by type
    const totals = await Transaction.aggregate([
      {
        $match: {
          user: mongoose.Types.ObjectId(req.user.id),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      balanceOverTime,
      totals: totals.reduce((acc, t) => {
        acc[t._id] = { total: t.total, count: t.count };
        return acc;
      }, {})
    });
  } catch (error) {
    console.error('Error fetching credit stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching credit statistics',
      error: error.message
    });
  }
};

export {
  createTransaction,
  earnCredits,
  spendCredits,
  refundCredits,
  giveBonusCredits,
  getTransactionHistory,
  getCreditBalance,
  getCreditStats
};
