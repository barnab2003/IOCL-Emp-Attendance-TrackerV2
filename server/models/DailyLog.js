const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema({
  empno: { type: String, required: true, ref: 'User' },
  date: { type: String, required: true }, // Format: YYYY-MM-DD for easier querying
  time: { type: String, required: true }, // Format: HH:MM:SS
  status: { type: String, required: true, enum: ['CHECKIN', 'CHECKOUT'] },
  reader: { 
    type: String, 
    required: true, 
    enum: [
      'IN/ ADM BB1', 'IN /ADM BB2', 'IN /ADM TS1', 'IN /ADM TS2', 'IN /ADM TS3', 'IN /ADM TS4', 'IN /ADM TS5', 'IN /ADM TS6',
      'OUT/ ADM BB1', 'OUT /ADM BB2', 'OUT /ADM TS1', 'OUT /ADM TS2', 'OUT /ADM TS3', 'OUT /ADM TS4', 'OUT /ADM TS5', 'OUT /ADM TS6',
      'IN/ EMP_GATE BB1', 'IN /EMP_GATE BB2', 'IN /EMP_GATE TS1', 'IN /EMP_GATE TS2', 'IN /EMP_GATE TS3', 'IN /EMP_GATE TS4', 'IN /EMP_GATE TS5', 'IN /EMP_GATE TS6',
      'OUT/ EMP_GATE BB1', 'OUT /EMP_GATE BB2', 'OUT /EMP_GATE TS1', 'OUT /EMP_GATE TS2', 'OUT /EMP_GATE TS3', 'OUT /EMP_GATE TS4', 'OUT /EMP_GATE TS5', 'OUT /EMP_GATE TS6'
    ]
  }
}, { timestamps: true });

// Indexing for faster log lookups by employee and date
dailyLogSchema.index({ empno: 1, date: 1 });

module.exports = mongoose.model('DailyLog', dailyLogSchema);