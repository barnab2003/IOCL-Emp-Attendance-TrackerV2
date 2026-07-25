const Attendance = require('../models/Attendance');
const Roster = require('../models/Roster');
const User = require('../models/User');
const moment = require('moment');

exports.getDashboardStats = async (req, res) => {
  try {
    const today = moment().format('YYYY-MM-DD');
    const startOfMonth = moment().startOf('month').format('YYYY-MM-DD');
    const endOfMonth = moment().endOf('month').format('YYYY-MM-DD');

    // 1. FIXED: Shift Allocation (Now supports the 'shifts' array)
    const todaysRoster = await Roster.find({ date: today });
    const shiftCounts = { G: 0, A: 0, B: 0, C: 0, OFF: 0 };
    
    todaysRoster.forEach(record => {
      // Look at the new 'shifts' array instead of the old 'shift' string
      if (record.shifts && Array.isArray(record.shifts)) {
        record.shifts.forEach(shift => {
          if (shiftCounts[shift] !== undefined) {
            shiftCounts[shift]++;
          }
        });
      }
    });

    const shiftAllocation = Object.keys(shiftCounts)
      .filter(key => key !== 'OFF') // Usually we hide OFF days from the active pie chart
      .map(key => ({
        name: `Shift ${key}`,
        value: shiftCounts[key]
      }))
      .filter(item => item.value > 0);

    // 2. Late Minutes by Dept
    const monthlyLogs = await Attendance.find({ 
      date: { $gte: startOfMonth, $lte: endOfMonth } 
    });
    const users = await User.find({});
    const userDeptMap = {};
    users.forEach(u => userDeptMap[u.empno] = u.department);

    const lateByDept = {};
    const otByDept = {};

    monthlyLogs.forEach(log => {
      const dept = userDeptMap[log.empno] || 'UNKNOWN';
      
      // Accumulate Late Minutes
      if (log.lateMinutes > 0) {
        if (!lateByDept[dept]) lateByDept[dept] = 0;
        lateByDept[dept] += log.lateMinutes;
      }
      
      // Accumulate Overtime
      if (log.otHours > 0) {
        if (!otByDept[dept]) otByDept[dept] = 0;
        otByDept[dept] += log.otHours;
      }
    });

    const lateMinutesData = Object.keys(lateByDept).map(key => ({
      department: key,
      minutes: lateByDept[key]
    }));

    const overtimeData = Object.keys(otByDept).map(key => ({
      name: key,
      value: otByDept[key]
    }));

    // 3. 7-Day Trend
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const d = moment().subtract(i, 'days').format('YYYY-MM-DD');
      
      // Fetch BOTH the attendance logs and the duty roster for this date
      const dayLogs = await Attendance.find({ date: d });
      const dayRoster = await Roster.find({ date: d });
      
      let present = 0;
      let absent = 0;
      const loggedEmployees = new Set();
      
      // Step A: Count the people who actually have logs in the database
      dayLogs.forEach(log => {
        loggedEmployees.add(log.empno); // Keep track of who showed up
        if (log.status === 'Present' || log.status === 'Late Entry') present++;
        if (log.status === 'Absent') absent++;
      });
      
      // Step B: Sweep the roster for missing employees (No-Shows)
      dayRoster.forEach(record => {
        // Check if they had an active shift (e.g., 'A', 'B', 'C') and not just 'OFF'
        const isScheduledToWork = record.shifts && record.shifts.some(shift => shift !== 'OFF');
        
        // If they were scheduled to work, but have NO attendance record, they are absent!
        if (isScheduledToWork && !loggedEmployees.has(record.empno)) {
          absent++;
        }
      });
      
      trendData.push({
        date: moment(d).format('MMM DD'),
        present,
        absent
      });
    }

    res.status(200).json({
      shiftAllocation,
      lateMinutesData,
      overtimeData,
      trendData
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};