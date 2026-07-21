const DailyLog = require('../models/DailyLog');
const Attendance = require('../models/Attendance');

// Shift Definitions
const shiftTimings = {
  'General': { start: '08:00', end: '16:00' },
  'A': { start: '06:00', end: '14:00' },
  'B': { start: '14:00', end: '22:00' },
  'C': { start: '22:00', end: '06:00' },
  'G^3': { start: '08:45', end: '16:45' }
};

// Helper: Convert "HH:MM" to minutes for easy math
const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours * 60) + minutes;
};

exports.processDailyAttendance = async (dateStr) => {
  console.log(`Starting attendance processing for ${dateStr}`);
  
  const logs = await DailyLog.find({ date: dateStr }).sort({ time: 1 });
  const logsByEmployee = {};
  
  // Group logs by employee number
  logs.forEach(log => {
    if (!logsByEmployee[log.empno]) logsByEmployee[log.empno] = [];
    logsByEmployee[log.empno].push(log);
  });

  for (const empno of Object.keys(logsByEmployee)) {
    const empLogs = logsByEmployee[empno];
    let status = 'present';
    let lateByMinutes = 0;
    
    // Short leave tracking variables
    let shortLeaves = [];
    let totalShortLeaveMinutes = 0;
    let reportedForShortLeave = false;
    
    const firstCheckIn = empLogs.find(l => l.status === 'CHECKIN');
    const lastCheckOut = [...empLogs].reverse().find(l => l.status === 'CHECKOUT');

    if (firstCheckIn && lastCheckOut) {
      const inMins = timeToMinutes(firstCheckIn.time);
      const outMins = timeToMinutes(lastCheckOut.time);
      let totalHoursInPlant = (outMins - inMins) / 60;
      
      // RULE: Mark absent if in plant for more than 16.5 hours
      if (totalHoursInPlant > 16.5) {
        status = 'absent';
      }

      // Late Entry Logic (Assuming 'General' shift for baseline)
      const shiftStartMins = timeToMinutes(shiftTimings['General'].start); 
      
      if (inMins > shiftStartMins) {
        lateByMinutes = inMins - shiftStartMins;
        // RULE: Late > 30 mins = absent. Late > 10 mins = late entry.
        if (lateByMinutes > 30) {
          status = 'absent';
        } else if (lateByMinutes > 10) {
          status = 'late entry';
        }
      }

      // ==========================================
      // SHORT LEAVE DETECTION LOGIC
      // ==========================================
      // Iterate through logs to find CHECKOUT -> CHECKIN pairs
      for (let i = 0; i < empLogs.length - 1; i++) {
        const currentLog = empLogs[i];
        const nextLog = empLogs[i + 1];

        // A short leave occurs when a CHECKOUT is followed by a CHECKIN
        if (currentLog.status === 'CHECKOUT' && nextLog.status === 'CHECKIN') {
          const outTimeMins = timeToMinutes(currentLog.time);
          const inTimeMins = timeToMinutes(nextLog.time);
          
          // Ensure we don't calculate negative time for overnight edge cases
          let duration = inTimeMins - outTimeMins;
          if (duration < 0) duration += (24 * 60); // Handle overnight C shift gap
          
          if (duration > 0) {
            shortLeaves.push({
              outTime: currentLog.time,
              inTime: nextLog.time,
              durationMinutes: duration
            });
            
            totalShortLeaveMinutes += duration;
            
            // RULE: If employee is out for more than 1 hour (60 mins), they are reported[cite: 1].
            if (duration > 60) {
              reportedForShortLeave = true;
            }
          }
        }
      }

      // UPDATE OR CREATE ATTENDANCE RECORD
      await Attendance.findOneAndUpdate(
        { empno, date: dateStr },
        { 
          status,
          lateByMinutes,
          totalHoursInPlant,
          shortLeaves,
          totalShortLeaveMinutes,
          reportedForShortLeave
        },
        { upsert: true, new: true }
      );
    }
  }
  console.log(`Finished processing attendance for ${dateStr}`);
};