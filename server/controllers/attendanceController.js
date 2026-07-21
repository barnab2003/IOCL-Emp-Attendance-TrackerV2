const fs = require('fs');
const csv = require('csv-parser');
const Attendance = require('../models/Attendance');
const moment = require('moment');

exports.uploadDailyLogs = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a CSV file.' });
  }

  const results = [];
  const rawPunches = {};

  // 1. Read and group the raw punches by EMPNO and Date
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => {
      // Expected CSV Headers: empno, date, time, machine
      const empno = data.empno?.toUpperCase().trim();
      const date = data.date?.trim();
      const time = data.time?.trim();
      const machine = data.machine?.trim(); // e.g., "ADM TS1,IN"

      if (!empno || !date || !time || !machine) return;

      const key = `${empno}_${date}`;
      if (!rawPunches[key]) {
        rawPunches[key] = { empno, date, punches: [] };
      }
      
      // Determine direction from the machine string
      const direction = machine.includes(',IN') ? 'IN' : 'OUT';
      
      rawPunches[key].punches.push({ time, direction, machine });
    })
    .on('end', async () => {
      try {
        // 2. Process each grouped day to calculate statuses
        for (const key in rawPunches) {
          const record = rawPunches[key];
          
          // Sort punches chronologically
          record.punches.sort((a, b) => moment(a.time, 'HH:mm').diff(moment(b.time, 'HH:mm')));

          const firstIn = record.punches.find(p => p.direction === 'IN');
          const lastOut = [...record.punches].reverse().find(p => p.direction === 'OUT');

          let calculatedStatus = 'Present';
          let lateByMinutes = 0;
          let shortLeaves = [];

          if (firstIn) {
            // Calculate Late Entry (Assuming 08:00 is standard start time for this example)
            const punchInTime = moment(firstIn.time, 'HH:mm');
            const shiftStart = moment('08:00', 'HH:mm');
            
            if (punchInTime.isAfter(shiftStart)) {
              calculatedStatus = 'Late Entry';
              lateByMinutes = punchInTime.diff(shiftStart, 'minutes');
            }
          } else {
            calculatedStatus = 'Absent';
          }

          // Calculate Short Leaves (Detecting intermediate OUT -> IN pairs)
          let outTime = null;
          for (const punch of record.punches) {
            if (punch.direction === 'OUT') {
              outTime = punch.time; // Employee stepped out
            } else if (punch.direction === 'IN' && outTime) {
              // Employee came back in, calculate duration
              const duration = moment(punch.time, 'HH:mm').diff(moment(outTime, 'HH:mm'), 'minutes');
              shortLeaves.push({
                outTime: outTime,
                inTime: punch.time,
                durationMinutes: duration
              });
              outTime = null; // Reset for potential next short leave
            }
          }

          // 3. Save to Database
          await Attendance.findOneAndUpdate(
            { empno: record.empno, date: record.date },
            {
              empno: record.empno,
              date: record.date,
              punchIn: firstIn ? firstIn.time : null,
              punchOut: lastOut ? lastOut.time : null,
              status: calculatedStatus,
              lateByMinutes: lateByMinutes,
              shortLeaves: shortLeaves,
              rawLogs: record.punches // Save the raw machine data for audit purposes
            },
            { upsert: true, new: true } // Create if doesn't exist, update if it does
          );
        }

        // Clean up the temporary uploaded file
        fs.unlinkSync(req.file.path);
        res.status(200).json({ message: 'Raw machine logs parsed and statuses calculated successfully.' });
      } catch (error) {
        res.status(500).json({ error: 'Error processing machine logs.', details: error.message });
      }
    });
};