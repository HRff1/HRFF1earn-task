const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['app_install', 'signup', 'survey', 'social_media', 'content_creation', 'other']
  },
  type: {
    type: String,
    required: true,
    enum: ['simple', 'complex', 'premium']
  },
  reward: {
    type: Number,
    required: true,
    min: 0
  },
  instructions: {
    type: String,
    required: true
  },
  requirements: {
    type: String,
    required: true
  },
  proofType: {
    type: String,
    enum: ['image', 'text', 'both'],
    default: 'image'
  },
  proofInstructions: {
    type: String,
    required: true
  },
  exampleProof: String,
  maxSubmissions: {
    type: Number,
    default: 100
  },
  currentSubmissions: {
    type: Number,
    default: 0
  },
  deadline: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  tags: [String],
  estimatedTime: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'easy'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

taskSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

taskSchema.virtual('isAvailable').get(function() {
  return this.isActive && 
         this.currentSubmissions < this.maxSubmissions && 
         (!this.deadline || this.deadline > new Date());
});

module.exports = mongoose.model('Task', taskSchema);