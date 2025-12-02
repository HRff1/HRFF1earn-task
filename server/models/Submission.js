const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  proofText: {
    type: String,
    trim: true
  },
  proofImages: [{
    url: String,
    filename: String
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'under_review'],
    default: 'pending'
  },
  adminNotes: String,
  rejectionReason: String,
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reward: {
    type: Number,
    default: 0
  },
  isPaid: {
    type: Boolean,
    default: false
  }
});

submissionSchema.index({ task: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);