const Attendance = require('../models/Attendance');
const Roster = require('../models/Roster');
const moment = require('moment');

// Fetch available OPEs for the logged-in executive
// Fetch available OPEs for the logged-in executive
exports.getAvailableOpe = async (req, res) => {
  try {
    // Find records where OPE was earned but not yet used
    const availableOpes = await Attendance.find({
      empno: req.user.empno,
      opeTriggered: true,
      opeIsRedeemed: { $ne: true } // <--- The Fix
    }).sort({ date: 1 });

    // Filter out expired ones (older than 60 days)
    const validOpes = availableOpes.filter(record => {
      const earnedDate = moment(record.date, 'YYYY-MM-DD');
      const daysOld = moment().diff(earnedDate, 'days');
      return daysOld <= 60; 
    });

    res.status(200).json(validOpes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch OPE bank data' });
  }
};

// Redeem an OPE for a specific future date
exports.redeemOpe = async (req, res) => {
  try {
    const { originalOpeDate, targetLeaveDate } = req.body;
    const empno = req.user.empno;

    // 1. Update the original attendance record (Remove cash payout, mark as used)
    await Attendance.findOneAndUpdate(
      { empno, date: originalOpeDate },
      { 
        opeIsRedeemed: true, 
        opeRedeemedForDate: targetLeaveDate,
        opeAmount: 0 // <--- CRITICAL: Prevents them from getting double-paid!
      },
      { returnDocument: 'after' }
    );

    // 2. Automatically insert an "OFF" shift into the Duty Roster for the requested date
    await Roster.findOneAndUpdate(
      { empno, date: targetLeaveDate },
      { shifts: ['OFF'] },
      { upsert: true, returnDocument: 'after' }
    );

    res.status(200).json({ message: 'Holiday successfully scheduled!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to redeem OPE' });
  }
};