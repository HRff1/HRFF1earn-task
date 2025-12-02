const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Withdrawal = require('../models/Withdrawal');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/wallet/balance
// @desc    Get user wallet balance and transactions
// @access  Private
router.get('/balance', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('wallet');
    
    res.json({
      success: true,
      balance: user.wallet.balance,
      totalEarned: user.wallet.totalEarned,
      totalWithdrawn: user.wallet.totalWithdrawn
    });
  } catch (error) {
    console.error('Get wallet balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching wallet balance'
    });
  }
});

// @route   GET /api/wallet/transactions
// @desc    Get user transactions
// @access  Private
router.get('/transactions', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, category } = req.query;
    
    const filter = { user: req.user.id };
    if (type && type !== 'all') {
      filter.type = type;
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const skip = (page - 1) * limit;
    const transactions = await Transaction.find(filter)
      .populate('task', 'title')
      .populate('withdrawal', 'amount status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    res.json({
      success: true,
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching transactions'
    });
  }
});

// @route   POST /api/wallet/withdraw
// @desc    Request withdrawal
// @access  Private
router.post('/withdraw', auth, [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('amount').custom(value => value >= 10).withMessage('Minimum withdrawal amount is ₹10'),
  body('method').isIn(['upi', 'bank_transfer']).withMessage('Invalid withdrawal method'),
  body('upiId').if(body('method').equals('upi')).notEmpty().withMessage('UPI ID is required for UPI withdrawal'),
  body('bankDetails.accountNumber').if(body('method').equals('bank_transfer')).notEmpty().withMessage('Account number is required'),
  body('bankDetails.ifscCode').if(body('method').equals('bank_transfer')).notEmpty().withMessage('IFSC code is required'),
  body('bankDetails.accountHolderName').if(body('method').equals('bank_transfer')).notEmpty().withMessage('Account holder name is required')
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

    const { amount, method, upiId, bankDetails } = req.body;
    const userId = req.user.id;

    // Get user with wallet details
    const user = await User.findById(userId);
    
    // Check if user has sufficient balance
    if (user.wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Check for pending withdrawals
    const pendingWithdrawals = await Withdrawal.countDocuments({
      user: userId,
      status: { $in: ['pending', 'processing'] }
    });

    if (pendingWithdrawals > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have pending withdrawal requests'
      });
    }

    // Create withdrawal request
    const withdrawalData = {
      user: userId,
      amount,
      method
    };

    if (method === 'upi') {
      withdrawalData.upiId = upiId;
      // Update user's UPI ID in profile
      user.profile.upiId = upiId;
    } else if (method === 'bank_transfer') {
      withdrawalData.bankDetails = bankDetails;
      // Update user's bank details in profile
      user.profile.bankDetails = bankDetails;
    }

    const withdrawal = new Withdrawal(withalData);
    await withdrawal.save();

    // Deduct amount from user's balance immediately
    user.wallet.balance -= amount;
    await user.save();

    // Create transaction record
    await Transaction.create({
      user: userId,
      type: 'debit',
      amount: amount,
      category: 'withdrawal',
      description: `Withdrawal request - ${method}`,
      withdrawal: withdrawal._id,
      balanceAfter: user.wallet.balance
    });

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      withdrawal,
      newBalance: user.wallet.balance
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during withdrawal request'
    });
  }
});

// @route   GET /api/wallet/withdrawals
// @desc    Get user withdrawal history
// @access  Private
router.get('/withdrawals', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const filter = { user: req.user.id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const withdrawals = await Withdrawal.find(filter)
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

// @route   GET /api/wallet/stats
// @desc    Get wallet statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get transaction statistics
    const transactionStats = await Transaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // Get monthly earnings for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyEarnings = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'credit',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          totalEarnings: { $sum: '$amount' },
          transactionCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    res.json({
      success: true,
      stats: {
        transactionStats,
        monthlyEarnings
      }
    });
  } catch (error) {
    console.error('Get wallet stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching wallet statistics'
    });
  }
});

module.exports = router;