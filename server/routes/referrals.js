const express = require('express');
const Referral = require('../models/Referral');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/referrals
// @desc    Get user's referrals
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const skip = (page - 1) * limit;
    const referrals = await Referral.find({ referrer: req.user.id })
      .populate('referred', 'name email createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Referral.countDocuments({ referrer: req.user.id });
    
    // Calculate total referral earnings
    const totalEarnings = await Referral.aggregate([
      { $match: { referrer: req.user.id, isRewarded: true } },
      { $group: { _id: null, total: { $sum: '$reward' } } }
    ]);

    res.json({
      success: true,
      referrals,
      totalEarnings: totalEarnings[0]?.total || 0,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get referrals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching referrals'
    });
  }
});

// @route   GET /api/referrals/stats
// @desc    Get referral statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const stats = await Referral.aggregate([
      { $match: { referrer: userId } },
      {
        $group: {
          _id: '$isRewarded',
          count: { $sum: 1 },
          totalReward: { $sum: '$reward' }
        }
      }
    ]);

    const totalReferrals = await Referral.countDocuments({ referrer: userId });
    const rewardedReferrals = await Referral.countDocuments({ referrer: userId, isRewarded: true });
    const pendingReferrals = totalReferrals - rewardedReferrals;

    res.json({
      success: true,
      stats: {
        totalReferrals,
        rewardedReferrals,
        pendingReferrals,
        totalEarned: stats.find(s => s._id === true)?.totalReward || 0,
        breakdown: stats
      }
    });
  } catch (error) {
    console.error('Get referral stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching referral statistics'
    });
  }
});

// @route   POST /api/referrals/reward
// @desc    Reward referrer when referred user completes first task (Internal use)
// @access  Private
router.post('/reward', auth, async (req, res) => {
  try {
    const { referredUserId, taskReward } = req.body;
    
    // Check if referral exists
    const referral = await Referral.findOne({
      referred: referredUserId,
      isRewarded: false
    }).populate('referrer');

    if (!referral) {
      return res.status(404).json({
        success: false,
        message: 'No pending referral found'
      });
    }

    // Calculate referral reward (10% of task reward)
    const referralReward = Math.round(taskReward * 0.1);

    // Update referral
    referral.reward = referralReward;
    referral.isRewarded = true;
    referral.rewardedAt = new Date();
    await referral.save();

    // Update referrer's wallet and stats
    const referrer = referral.referrer;
    referrer.wallet.balance += referralReward;
    referrer.wallet.totalEarned += referralReward;
    referrer.stats.referralEarnings += referralReward;
    await referrer.save();

    // Create transaction record
    await Transaction.create({
      user: referrer._id,
      type: 'credit',
      amount: referralReward,
      category: 'referral',
      description: `Referral reward from ${referredUserId}`,
      balanceAfter: referrer.wallet.balance
    });

    res.json({
      success: true,
      message: 'Referral reward processed successfully',
      reward: referralReward
    });
  } catch (error) {
    console.error('Process referral reward error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing referral reward'
    });
  }
});

// @route   GET /api/referrals/leaderboard
// @desc    Get top referrers
// @access  Private
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const leaderboard = await Referral.aggregate([
      {
        $group: {
          _id: '$referrer',
          totalReferrals: { $sum: 1 },
          totalReward: { $sum: '$reward' },
          rewardedReferrals: {
            $sum: { $cond: ['$isRewarded', 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          email: '$user.email',
          totalReferrals: 1,
          totalReward: 1,
          rewardedReferrals: 1
        }
      },
      { $sort: { totalReward: -1 } },
      { $limit: parseInt(limit) }
    ]);

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    console.error('Get referral leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching referral leaderboard'
    });
  }
});

module.exports = router;