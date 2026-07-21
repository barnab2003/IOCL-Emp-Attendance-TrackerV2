const mongoose = require('mongoose');

const rosterSchema = new mongoose.Schema({
  empno: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  date: {
    type: String, 
    required: true
  },
  // CHANGED: Now an array to support double/triple shifts
  shifts: [{
    type: String,
    enum: ['A', 'B', 'C', 'G', 'OFF']
  }],
  assignedBy: {
    type: String, 
    required: true
  }
}, { 
  timestamps: true 
});

rosterSchema.index({ empno: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Roster', rosterSchema);