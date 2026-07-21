const Attendance = require('../models/Attendance');
const User = require('../models/User');
const moment = require('moment');

exports.calculateOPE = async (req, res) => {
  try {
    const userFilter = req.user.isAdmin ? {} : { empno: req.user.empno };
    const users = await User.find(userFilter);
    
    const report = [];

    for (const user of users) {
      // Force lowercase to avoid case-sensitivity bugs
      const role = (user.role || '').toLowerCase();
      
      // Skip apprentices and admins for OT payouts
      if (role === 'apprentice' || role === 'admin') continue; 

      const attendanceRecords = await Attendance.find({ empno: user.empno });
      
      let opeDays = 0;
      let totalOTHours = 0;

      for (const record of attendanceRecords) {
        if (!record.punchIn || !record.punchOut) continue;

        const inTime = moment(record.punchIn, 'HH:mm');
        const outTime = moment(record.punchOut, 'HH:mm');
        
        if (outTime.isBefore(inTime)) {
          outTime.add(1, 'days');
        }
        
        const hoursWorked = outTime.diff(inTime, 'hours', true);

        if (role === 'executive') {
          if (hoursWorked >= 12) {
            opeDays++;
          }
        } else if (role === 'employee') {
          const standardShiftHours = 8;
          if (hoursWorked > standardShiftHours) {
            totalOTHours += (hoursWorked - standardShiftHours);
          }
        }
      }

      const opePayout = opeDays * 1205; 
      const otPayout = totalOTHours * 250; 
      const finalPayout = role === 'executive' ? opePayout : otPayout;

      report.push({
        empno: user.empno,
        name: user.name,
        role: user.role, // Keep original casing for the table display
        totalOTHours: totalOTHours.toFixed(2),
        opeDays,
        opePayout,
        otPayout,
        calculatedPayout: finalPayout // Send the final number directly to React
      });
    }

    res.status(200).json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to calculate OPE/OT.' });
  }
};