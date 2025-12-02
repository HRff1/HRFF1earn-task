const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 10
  },
  method: {
    type: String,
    enum: ['upi', 'bank_transfer'],
    required: true
  },
  upiId: String,
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  adminNotes: String,
  failureReason: String,
  processedAt: Date,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  transactionId: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

withdrawalSchema.virtual('isEditable').get(function() {
  return this.status === 'pending';
});

module.exports = mongoose.model('Withdrawal', withdrawalSchema);