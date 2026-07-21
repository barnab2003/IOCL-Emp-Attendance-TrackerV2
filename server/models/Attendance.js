const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  empno: { type: String, required: true },
  date: { type: String, required: true },
  punchIn: { type: String },
  punchOut: { type: String },
  status: { type: String, default: 'Absent' },
  lateMinutes: { type: Number, default: 0 },
  // Add this line anywhere inside your attendanceSchema object
  machinePunches: [{ type: String }],
  isReported: { type: Boolean, default: false },
  penaltyHours: { type: Number, default: 0 },
  penaltyAmount: { type: Number, default: 0 },
  opeIsRedeemed: { type: Boolean, default: false }, // This means "Not Equal to True",
  opeRedeemedForDate: { type: String, default: null },
  // New Mathematical Fields
  totalHours: { type: Number, default: 0 },
  otHours: { type: Number, default: 0 },
  otPay: { type: Number, default: 0 },
  opeTriggered: { type: Boolean, default: false },
  opeAmount: { type: Number, default: 0 },
  remarks: { type: String },

  shortLeaves: [{
    outTime: String,
    inTime: String,
    durationMinutes: Number,
    status: {
      type: String,
      enum: ['Pending', 'Authorized', 'Unauthorized'],
      default: 'Pending'
    }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);