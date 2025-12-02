const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
  referrer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referred: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referralCode: {
    type: String,
    required: true
  },
  reward: {
    type: Number,
    default: 0
  },
  isRewarded: {
    type: Boolean,
    default: false
  },
  rewardedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

referralSchema.index({ referrer: 1, referred: 1 }, { unique: true });

module.exports = mongoose.model('Referral', referralSchema);