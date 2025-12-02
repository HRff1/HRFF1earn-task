const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all available tasks
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      category, 
      type, 
      difficulty, 
      search, 
      page = 1, 
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { isActive: true };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (type && type !== 'all') {
      filter.type = type;
    }
    
    if (difficulty && difficulty !== 'all') {
      filter.difficulty = difficulty;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Get user's submissions to filter out completed tasks
    const userSubmissions = await Submission.find({ 
      user: req.user.id, 
      status: { $in: ['pending', 'approved', 'under_review'] } 
    }).select('task');
    
    const completedTaskIds = userSubmissions.map(sub => sub.task.toString());
    
    // Exclude completed tasks
    filter._id = { $nin: completedTaskIds };

    // Sort configuration
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const skip = (page - 1) * limit;
    const tasks = await Task.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-createdBy');

    const total = await Task.countDocuments(filter);

    res.json({
      success: true,
      tasks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks'
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).select('-createdBy');
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user has already submitted this task
    const existingSubmission = await Submission.findOne({
      task: task._id,
      user: req.user.id
    });

    res.json({
      success: true,
      task,
      hasSubmitted: !!existingSubmission,
      submissionStatus: existingSubmission?.status
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task'
    });
  }
});

// @route   POST /api/tasks
// @desc    Create new task (Admin only)
// @access  Private/Admin
router.post('/', adminAuth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').isIn(['app_install', 'signup', 'survey', 'social_media', 'content_creation', 'other'])
    .withMessage('Invalid category'),
  body('type').isIn(['simple', 'complex', 'premium']).withMessage('Invalid type'),
  body('reward').isNumeric().withMessage('Reward must be a number'),
  body('instructions').notEmpty().withMessage('Instructions are required'),
  body('requirements').notEmpty().withMessage('Requirements are required'),
  body('proofInstructions').notEmpty().withMessage('Proof instructions are required'),
  body('estimatedTime').notEmpty().withMessage('Estimated time is required')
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

    const taskData = {
      ...req.body,
      createdBy: req.user.id
    };

    const task = new Task(taskData);
    await task.save();

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating task'
    });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update task (Admin only)
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating task'
    });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task (Admin only)
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting task'
    });
  }
});

// @route   GET /api/tasks/categories/stats
// @desc    Get task statistics by category
// @access  Private
router.get('/categories/stats', auth, async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          avgReward: { $avg: '$reward' },
          maxReward: { $max: '$reward' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task statistics'
    });
  }
});

module.exports = router;