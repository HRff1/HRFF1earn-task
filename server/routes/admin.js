const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const Withdrawal = require('../models/Withdrawal');
const Transaction = require('../models/Transaction');
const { adminAuth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    // Get overall statistics
    const totalUsers = await User.countDocuments();
    const totalTasks = await Task.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const totalWithdrawals = await Withdrawal.countDocuments();

    // Get user statistics
    const activeUsers = await User.countDocuments({ isActive: true });
    const newUsersToday = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    // Get task statistics
    const activeTasks = await Task.countDocuments({ isActive: true });
    const completedTasks = await Task.aggregate([
      { $match: { currentSubmissions: { $gte: 1 } } },
      { $count: 'completedTasks' }
    ]);

    // Get submission statistics
    const submissionStats = await Submission.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get withdrawal statistics
    const withdrawalStats = await Withdrawal.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // Get recent activities
    const recentUsers = await User.find()
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentSubmissions = await Submission.find()
      .populate('user', 'name email')
      .populate('task', 'title')
      .sort({ submittedAt: -1 })
      .limit(5);

    const recentWithdrawals = await Withdrawal.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      dashboard: {
        statistics: {
          totalUsers,
          totalTasks,
          totalSubmissions,
          totalWithdrawals,
          activeUsers,
          newUsersToday,
          activeTasks,
          completedTasks: completedTasks[0]?.completedTasks || 0
        },
        submissionStats,
        withdrawalStats,
        recentActivities: {
          users: recentUsers,
          submissions: recentSubmissions,
          withdrawals: recentWithdrawals
        }
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard data'
    });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role, status } = req.query;
    
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (role && role !== 'all') {
      filter.role = role;
    }
    if (status && status !== 'all') {
      filter.isActive = status === 'active';
    }

    const skip = (page - 1) * limit;
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user (Admin only)
// @access  Private/Admin
router.put('/users/:id', adminAuth, async (req, res) => {
  try {
    const { isActive, role, wallet } = req.body;
    const updateData = {};

    if (isActive !== undefined) updateData.isActive = isActive;
    if (role) updateData.role = role;
    if (wallet) {
      updateData.wallet = {
        ...req.body.wallet
      };
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
});

// @route   GET /api/admin/withdrawals
// @desc    Get all withdrawals (Admin only)
// @access  Private/Admin
router.get('/withdrawals', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    let userFilter = {};
    if (search) {
      userFilter = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const skip = (page - 1) * limit;
    
    // Find users matching search criteria
    let userIds = [];
    if (search) {
      const users = await User.find(userFilter).select('_id');
      userIds = users.map(u => u._id);
      filter.user = { $in: userIds };
    }

    const withdrawals = await Withdrawal.find(filter)
      .populate('user', 'name email phone profile')
      .populate('processedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Withdrawal.countDocuments(filter);

    res.json({
      success: true,
      withdrawals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get withdrawals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching withdrawals'
    });
  }
});

// @route   PUT /api/admin/withdrawals/:id
// @desc    Process withdrawal (Admin only)
// @access  Private/Admin
router.put('/withdrawals/:id', adminAuth, [
  body('status').isIn(['processing', 'completed', 'failed']).withMessage('Invalid status'),
  body('adminNotes').optional().isLength({ max: 500 }).withMessage('Admin notes too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, adminNotes, transactionId, failureReason } = req.body;
    const withdrawal = await Withdrawal.findById(req.params.id).populate('user');

    if (!withdrawal) {
      return res.status(404).json({
        success: false,
        message: 'Withdrawal not found'
      });
    }

    if (withdrawal.status === 'completed' || withdrawal.status === 'failed') {
      return res.status(400).json({
        success: false,
        message: 'Withdrawal has already been processed'
      });
    }

    // Update withdrawal
    withdrawal.status = status;
    withdrawal.adminNotes = adminNotes;
    withdrawal.processedBy = req.user.id;
    withdrawal.processedAt = new Date();

    if (transactionId) {
      withdrawal.transactionId = transactionId;
    }

    if (status === 'failed') {
      withdrawal.failureReason = failureReason;
      // Refund the amount to user's wallet
      await User.findByIdAndUpdate(withdrawal.user._id, {
        $inc: { 'wallet.balance': withdrawal.amount }
      });

      // Create refund transaction
      await Transaction.create({
        user: withdrawal.user._id,
        type: 'credit',
        amount: withdrawal.amount,
        category: 'refund',
        description: `Refund for failed withdrawal`,
        withdrawal: withdrawal._id,
        balanceAfter: withdrawal.user.wallet.balance + withdrawal.amount
      });
    } else if (status === 'completed') {
      // Update total withdrawn amount
      await User.findByIdAndUpdate(withdrawal.user._id, {
        $inc: { 'wallet.totalWithdrawn': withdrawal.amount }
      });
    }

    await withdrawal.save();

    res.json({
      success: true,
      message: `Withdrawal ${status} successfully`,
      withdrawal
    });
  } catch (error) {
    console.error('Process withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing withdrawal'
    });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get platform analytics (Admin only)
// @access  Private/Admin
router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let dateFilter = {};
    if (period === '7d') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === '30d') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
    } else if (period === '90d') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } };
    }

    // User growth
    const userGrowth = await User.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Task completion trends
    const taskCompletions = await Submission.aggregate([
      { $match: { ...dateFilter, status: 'approved' } },
      {
        $group: {
          _id: {
            year: { $year: '$reviewedAt' },
            month: { $month: '$reviewedAt' },
            day: { $dayOfMonth: '$reviewedAt' }
          },
          count: { $sum: 1 },
          totalReward: { $sum: '$reward' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Revenue analytics
    const revenue = await Transaction.aggregate([
      { $match: { ...dateFilter, type: 'debit', category: 'withdrawal' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalWithdrawal: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Category performance
    const categoryPerformance = await Submission.aggregate([
      { $match: { status: 'approved' } },
      {
        $lookup: {
          from: 'tasks',
          localField: 'task',
          foreignField: '_id',
          as: 'taskInfo'
        }
      },
      { $unwind: '$taskInfo' },
      {
        $group: {
          _id: '$taskInfo.category',
          submissions: { $sum: 1 },
          totalReward: { $sum: '$reward' },
          avgReward: { $avg: '$reward' }
        }
      },
      { $sort: { submissions: -1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        userGrowth,
        taskCompletions,
        revenue,
        categoryPerformance
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
});

module.exports = router;