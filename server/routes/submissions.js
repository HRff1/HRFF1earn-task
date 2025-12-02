const express = require('express');
const { body, validationResult } = require('express-validator');
const Submission = require('../models/Submission');
const Task = require('../models/Task');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// @route   POST /api/submissions
// @desc    Submit task completion proof
// @access  Private
router.post('/', auth, upload.array('proofImages', 5), [
  body('task').notEmpty().withMessage('Task ID is required'),
  body('proofText').optional().isLength({ min: 10 }).withMessage('Proof text must be at least 10 characters')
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

    const { task: taskId, proofText } = req.body;
    const userId = req.user.id;

    // Check if task exists and is available
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (!task.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Task is no longer available'
      });
    }

    if (task.currentSubmissions >= task.maxSubmissions) {
      return res.status(400).json({
        success: false,
        message: 'Task submission limit reached'
      });
    }

    if (task.deadline && new Date() > task.deadline) {
      return res.status(400).json({
        success: false,
        message: 'Task deadline has passed'
      });
    }

    // Check if user has already submitted this task
    const existingSubmission = await Submission.findOne({
      task: taskId,
      user: userId
    });

    if (existingSubmission) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted this task'
      });
    }

    // Process uploaded files
    const proofImages = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        proofImages.push({
          url: `/uploads/submissions/${file.filename}`,
          filename: file.filename
        });
      });
    }

    // Validate proof based on task requirements
    if (task.proofType === 'image' && proofImages.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one proof image is required for this task'
      });
    }

    if (task.proofType === 'text' && !proofText) {
      return res.status(400).json({
        success: false,
        message: 'Proof text is required for this task'
      });
    }

    if (task.proofType === 'both' && (proofImages.length === 0 || !proofText)) {
      return res.status(400).json({
        success: false,
        message: 'Both proof image and text are required for this task'
      });
    }

    // Create submission
    const submission = new Submission({
      task: taskId,
      user: userId,
      proofText,
      proofImages,
      reward: task.reward
    });

    await submission.save();

    // Update task submission count
    task.currentSubmissions += 1;
    await task.save();

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.tasksPending': 1 }
    });

    res.status(201).json({
      success: true,
      message: 'Task submitted successfully for review',
      submission
    });
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during submission'
    });
  }
});

// @route   GET /api/submissions
// @desc    Get user's submissions
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { user: req.user.id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const submissions = await Submission.find(filter)
      .populate('task', 'title category reward')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Submission.countDocuments(filter);

    res.json({
      success: true,
      submissions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching submissions'
    });
  }
});

// @route   GET /api/submissions/admin
// @desc    Get all submissions (Admin only)
// @access  Private/Admin
router.get('/admin', adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;
    
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { 'user.name': { $regex: search, $options: 'i' } },
        { 'user.email': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const submissions = await Submission.find(filter)
      .populate('task', 'title category reward')
      .populate('user', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Submission.countDocuments(filter);

    res.json({
      success: true,
      submissions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching submissions'
    });
  }
});

// @route   PUT /api/submissions/:id/review
// @desc    Review submission (Admin only)
// @access  Private/Admin
router.put('/:id/review', adminAuth, [
  body('status').isIn(['approved', 'rejected']).withMessage('Invalid status'),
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

    const { status, adminNotes, rejectionReason } = req.body;
    const submission = await Submission.findById(req.params.id)
      .populate('user')
      .populate('task');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (submission.status !== 'pending' && submission.status !== 'under_review') {
      return res.status(400).json({
        success: false,
        message: 'Submission has already been reviewed'
      });
    }

    // Update submission
    submission.status = status;
    submission.adminNotes = adminNotes;
    submission.reviewedBy = req.user.id;
    submission.reviewedAt = new Date();

    if (status === 'rejected') {
      submission.rejectionReason = rejectionReason;
    }

    await submission.save();

    // Update user stats
    const userUpdate = {};
    if (status === 'approved') {
      userUpdate.$inc = {
        'stats.tasksCompleted': 1,
        'stats.tasksPending': -1,
        'wallet.balance': submission.reward,
        'wallet.totalEarned': submission.reward
      };
      submission.isPaid = true;
      await submission.save();

      // Create transaction record
      await Transaction.create({
        user: submission.user._id,
        type: 'credit',
        amount: submission.reward,
        category: 'task_completion',
        description: `Reward for completing task: ${submission.task.title}`,
        task: submission.task._id,
        submission: submission._id,
        balanceAfter: submission.user.wallet.balance + submission.reward
      });

    } else if (status === 'rejected') {
      userUpdate.$inc = {
        'stats.tasksRejected': 1,
        'stats.tasksPending': -1
      };
    }

    await User.findByIdAndUpdate(submission.user._id, userUpdate);

    res.json({
      success: true,
      message: `Submission ${status} successfully`,
      submission
    });
  } catch (error) {
    console.error('Review submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during submission review'
    });
  }
});

// @route   GET /api/submissions/stats
// @desc    Get submission statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const stats = await Submission.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalReward: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, '$reward', 0] } }
        }
      }
    ]);

    const totalSubmissions = await Submission.countDocuments({ user: userId });

    res.json({
      success: true,
      stats: {
        totalSubmissions,
        statusBreakdown: stats,
        totalEarned: stats.find(s => s._id === 'approved')?.totalReward || 0
      }
    });
  } catch (error) {
    console.error('Get submission stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching submission statistics'
    });
  }
});

module.exports = router;