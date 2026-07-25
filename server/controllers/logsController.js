const fs = require('fs');
const csv = require('csv-parser');
const moment = require('moment');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Roster = require('../models/Roster');
// --- FUNCTION 1: Fetch logs for the frontend ---
// --- FUNCTION 1: Fetch logs for the frontend ---
exports.getLogs = async (req, res) => {
  try {
    const query = req.user.isAdmin ? {} : { empno: req.user.empno };
    
    // 1. Fetch physical punch logs
    const actualLogs = await Attendance.find(query).lean();
    
    // 2. Fetch the roster up to TODAY (don't mark future days as absent)
    const today = moment().format('YYYY-MM-DD');
    const rosterQuery = { ...query, date: { $lte: today } };
    const rosterEntries = await Roster.find(rosterQuery).lean();

    // 3. Create a dictionary mapping for lightning-fast lookup
    const logsByKey = {};
    actualLogs.forEach(log => {
      logsByKey[`${log.empno}_${log.date}`] = log;
    });

    const combinedHistory = [];

    // 4. Sweep the roster for No-Shows
    rosterEntries.forEach(roster => {
      // Check if they were scheduled for a working shift (not OFF)
      const isWorkingDay = roster.shifts && roster.shifts.some(s => s !== 'OFF');
      const key = `${roster.empno}_${roster.date}`;

      if (logsByKey[key]) {
        // They have a physical log, add it and remove from dictionary
        combinedHistory.push(logsByKey[key]);
        delete logsByKey[key]; 
      } else if (isWorkingDay) {
        // ERROR: Scheduled to work but no log exists! Inject Absent record.
        combinedHistory.push({
          empno: roster.empno,
          date: roster.date,
          status: 'Absent',
          lateMinutes: 0,
          noShowMissingLog: true // Flag for the frontend
        });
      }
    });

    // 5. Add any remaining logs (e.g., they worked on an OFF day)
    Object.values(logsByKey).forEach(log => {
      combinedHistory.push(log);
    });

    // 6. Sort descending by date
    combinedHistory.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json(combinedHistory);
  } catch (error) {
    console.error("Error fetching combined logs:", error);
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
};

// --- FUNCTION 2: Process the CSV Uploads (with strict rules) ---
exports.uploadLogs = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No CSV file uploaded.' });

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        const users = await User.find({});
        const userMap = {};
        users.forEach(u => userMap[u.empno] = u);

        const grouped = {};
        results.forEach(row => {
          const key = `${row.EMPNO}_${row.Date}`;
          if (!grouped[key]) grouped[key] = [];
          grouped[key].push({ 
            time: row.Time, 
            direction: row.Direction.toUpperCase(),
            machine: row.Machine
          });
        });

        for (const key of Object.keys(grouped)) {
          const [empno, date] = key.split('_');
          const punches = grouped[key].sort((a, b) => a.time.localeCompare(b.time));

          let punchIn = null;
          let punchOut = null;
          let durationMinutes = 0;
          let shortLeaves = [];
          let lastOutTime = null;
          let machinePunches = [];

          let status = 'Present';
          let isReported = false;
          let remarks = '';

          punches.forEach(p => {
            machinePunches.push(`${p.time} - ${p.machine},${p.direction}`); 

            if (p.direction === 'IN') {
              if (!punchIn) punchIn = p.time;
              if (lastOutTime) {
                const slDuration = moment(p.time, 'HH:mm').diff(moment(lastOutTime, 'HH:mm'), 'minutes');
                if (slDuration > 0) {
                  shortLeaves.push({ outTime: lastOutTime, inTime: p.time, durationMinutes: slDuration });
                  
                  // RULE: Short Leave > 60 mins flags the employee
                  if (slDuration > 60) {
                    isReported = true;
                    remarks = 'Reported: Short leave exceeded 1 hour limit. ';
                  }
                }
                lastOutTime = null;
              }
            } else if (p.direction === 'OUT') {
              punchOut = p.time;
              lastOutTime = p.time;
            }
          });

          if (punchIn && punchOut) {
            let inM = moment(punchIn, 'HH:mm');
            let outM = moment(punchOut, 'HH:mm');
            if (outM.isBefore(inM)) outM.add(1, 'days');
            durationMinutes = outM.diff(inM, 'minutes');
            shortLeaves.forEach(sl => durationMinutes -= sl.durationMinutes);
          }

          const totalHours = durationMinutes / 60;
          const user = userMap[empno];
          const hourlyRate = user ? (user.basicDelay + user.salaryRate) / 208 : 0;

          let otHours = 0;
          let otPay = 0;
          let opeTriggered = false;
          let opeAmount = 0;
          let penaltyHours = 0;
          let penaltyAmount = 0;

          const expectedStart = moment('08:00', 'HH:mm');
          const actualStart = moment(punchIn, 'HH:mm');
          let lateMinutes = actualStart.diff(expectedStart, 'minutes');
          if (lateMinutes < 0) lateMinutes = 0;

          // RULE: Late > 30 minutes = Absent
          if (lateMinutes > 30) {
            status = 'Absent';
            remarks += 'Late by > 30 mins. Marked Absent.';
            otHours = 0;
            otPay = 0;
            opeTriggered = false;
          } 
          // RULE: > 16.5 Hours = Absent
          else if (totalHours > 16.5) {
            status = 'Absent';
            remarks += 'Exceeded 16.5 hours inside plant. Marked Absent.';
            otHours = 0;
            otPay = 0;
            opeTriggered = false;
          } 
          else {
            // Check Lateness Penalties for Present employees
            if (lateMinutes > 10) {
              status = 'Late Entry';
              penaltyHours = 1;
              penaltyAmount = hourlyRate; // 1 Hour of their specific salary deducted
              remarks += 'Late > 10m: 1 Hour Pay Deducted. ';
            } else if (lateMinutes > 0) {
              status = 'Late Entry';
            }

            // Normal Overtime & OPE Calculation
            if (user && totalHours > 8) {
              if (user.role === 'employee') {
                otHours = totalHours - 8;
                otPay = otHours * hourlyRate;
              } 
              else if (user.role === 'executive' && totalHours >= 12) {
                opeTriggered = true;
                opeAmount = 1205; 
                remarks += 'OPE Triggered (Holiday Valid).';
              }
            }
          }

          await Attendance.findOneAndUpdate(
            { empno, date },
            { 
              punchIn, punchOut, status, lateMinutes,
              totalHours: parseFloat(totalHours.toFixed(2)),
              otHours: parseFloat(otHours.toFixed(2)),
              otPay: parseFloat(otPay.toFixed(2)),
              opeTriggered, opeAmount, remarks, shortLeaves,
              machinePunches, 
              isReported, 
              penaltyHours, 
              penaltyAmount: parseFloat(penaltyAmount.toFixed(2))
            },
            { upsert: true, returnDocument: 'after' }
          );
        }

        fs.unlinkSync(req.file.path); 
        res.status(200).json({ message: 'Logs processed with strict penalties successfully!' });

      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to process logs' });
      }
    });
};

// Fetch all logs that have the isReported flag triggered
exports.getReportedLogs = async (req, res) => {
  try {
    const reportedLogs = await Attendance.find({ isReported: true }).sort({ date: -1 });
    res.status(200).json(reportedLogs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reported logs' });
  }
};

// Resolve a report (Dismiss or Apply Fine)
exports.resolveReport = async (req, res) => {
  try {
    const { logId, action, customPenalty } = req.body;
    
    const log = await Attendance.findById(logId);
    if (!log) return res.status(404).json({ error: 'Log not found' });

    if (action === 'dismiss') {
      log.isReported = false; // Forgive the violation, clear the flag
    } else if (action === 'penalize') {
      log.isReported = false; // Clear the flag
      log.penaltyAmount = (log.penaltyAmount || 0) + Number(customPenalty); // Add the custom fine
    }

    await log.save();
    res.status(200).json({ message: 'Violation resolved successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve violation' });
  }
};

// --- NEW FUNCTION: Plant Availability Search ---
exports.getPlantAvailability = async (req, res) => {
  try {
    const { date, startTime, endTime, role, department } = req.query;
    
    if (!date) return res.status(400).json({ error: 'Date is required for search.' });

    // 1. Filter Users by Role and Department
    const userQuery = {};
    if (role && role !== 'all') userQuery.role = role;
    if (department && department !== 'all') userQuery.department = department;
    
    // Using require here just in case User wasn't imported at the top of your file
    const User = require('../models/User'); 
    const users = await User.find(userQuery).lean();
    
    const userMap = {};
    users.forEach(u => userMap[u.empno] = u);
    const validEmpnos = Object.keys(userMap);

    // 2. Fetch Attendance for those users on the specified date
    const logs = await Attendance.find({ 
      date, 
      empno: { $in: validEmpnos } 
    }).lean();

    // 3. Filter by Time Overlap
    const availablePersonnel = [];
    
    logs.forEach(log => {
      if (!log.punchIn) return; // Skip if they never entered

      // If they haven't punched out yet, assume they are still inside (23:59)
      const pIn = log.punchIn;
      const pOut = log.punchOut || '23:59'; 

      // A person is in the plant if their shift STARTS before the search ENDS
      // AND their shift ENDS after the search STARTS.
      if (pIn <= endTime && pOut >= startTime) {
        const u = userMap[log.empno];
        availablePersonnel.push({
          empno: log.empno,
          name: u?.name || 'Unknown',
          role: u?.role || 'N/A',
          department: u?.department || 'N/A',
          punchIn: log.punchIn,
          punchOut: log.punchOut || 'Still In Plant'
        });
      }
    });

    res.status(200).json(availablePersonnel);
  } catch (error) {
    console.error("Availability Search Error:", error);
    res.status(500).json({ error: 'Failed to search plant availability' });
  }
};