const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  empno: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  startDate: {
    type: String, // Format YYYY-MM-DD
    required: true
  },
  endDate: {
    type: String, // Format YYYY-MM-DD
    required: true
  },
  leaveType: {
    type: String,
    enum: ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Holiday'],
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  approvedBy: {
    type: String,
    default: null
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Leave', leaveSchema);