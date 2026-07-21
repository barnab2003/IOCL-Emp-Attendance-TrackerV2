const mongoose = require('mongoose');

const overtimeSchema = new mongoose.Schema({
  empno: { type: String, required: true, ref: 'User' },
  date: { type: String, required: true },
  hoursWorked: { type: Number, required: true },
  
  // Executive Specific Logic
  isExecutiveOPE: { type: Boolean, default: false },
  opeChoice: { type: String, enum: ['cash', 'holiday', 'pending'], default: 'pending' },
  holidayExpiryDate: { type: Date }, // Set to 2 calendar months out
  holidayUsed: { type: Boolean, default: false },
  autoPaidToFollowingMonth: { type: Boolean, default: false }, // Automatically turns true if holiday expires
  
  // Normal Employee Specific Logic
  otAmountEarned: { type: Number, default: 0 } // Calculated as: (basicDelay + salaryRate) / 208 * hoursWorked
}, { timestamps: true });

module.exports = mongoose.model('Overtime', overtimeSchema);