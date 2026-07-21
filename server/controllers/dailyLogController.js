const DailyLog = require('../models/DailyLog');
const fs = require('fs');
const csv = require('csv-parser');
// @desc    Record a new punch (IN/OUT)
// @route   POST /api/logs/punch
exports.recordPunch = async (req, res) => {
  try {
    const { empno, date, time, status, reader } = req.body;

    // Validate the reader matches one of the designated punching machines
    const validReaders = [
      'IN/ ADM BB1', 'IN /ADM BB2', 'IN /ADM TS1', 'IN /ADM TS2', 'IN /ADM TS3', 'IN /ADM TS4', 'IN /ADM TS5', 'IN /ADM TS6',
      'OUT/ ADM BB1', 'OUT /ADM BB2', 'OUT /ADM TS1', 'OUT /ADM TS2', 'OUT /ADM TS3', 'OUT /ADM TS4', 'OUT /ADM TS5', 'OUT /ADM TS6',
      'IN/ EMP_GATE BB1', 'IN /EMP_GATE BB2', 'IN /EMP_GATE TS1', 'IN /EMP_GATE TS2', 'IN /EMP_GATE TS3', 'IN /EMP_GATE TS4', 'IN /EMP_GATE TS5', 'IN /EMP_GATE TS6',
      'OUT/ EMP_GATE BB1', 'OUT /EMP_GATE BB2', 'OUT /EMP_GATE TS1', 'OUT /EMP_GATE TS2', 'OUT /EMP_GATE TS3', 'OUT /EMP_GATE TS4', 'OUT /EMP_GATE TS5', 'OUT /EMP_GATE TS6'
    ];

    if (!validReaders.includes(reader)) {
      return res.status(400).json({ error: 'Invalid punching machine reader ID.' });
    }

    const newLog = await DailyLog.create({
      empno: empno.toUpperCase(),
      date,
      time,
      status, // 'CHECKIN' or 'CHECKOUT'
      reader
    });

    res.status(201).json({ message: 'Punch recorded successfully.', log: newLog });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record punch.', details: error.message });
  }
};
// @desc    Bulk import daily logs via CSV
// @route   POST /api/logs/import
// @access  Admin
exports.importLogsCSV = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No CSV file uploaded.' });
  }

  const results = [];
  
  // Read the uploaded file and parse it
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        // Map the CSV rows to your Mongoose schema structure
        // Expected CSV Headers: EMPNO, Date, Time, Status, Reader
        const logsToInsert = results.map(row => ({
          empno: row.EMPNO.toUpperCase(),
          date: row.Date, // Expected format: YYYY-MM-DD
          time: row.Time, // Expected format: HH:MM
          status: row.Status.toUpperCase(), // CHECKIN or CHECKOUT
          reader: row.Reader
        }));

        // Insert into database safely
        await DailyLog.insertMany(logsToInsert, { ordered: false }); // ordered: false ignores duplicates if they exist

        // Delete the temporary file from the server
        fs.unlinkSync(req.file.path);

        res.status(200).json({ 
          message: `Successfully imported ${logsToInsert.length} log entries.` 
        });
      } catch (error) {
        // Cleanup file on error
        fs.unlinkSync(req.file.path);
        res.status(500).json({ error: 'Database insertion failed during CSV import.', details: error.message });
      }
    });
};
// @desc    Get daily logs for the authenticated employee
// @route   GET /api/logs/my-logs
exports.getMyLogs = async (req, res) => {
  try {
    // req.user is provided by the requireAuth middleware
    const logs = await DailyLog.find({ empno: req.user.empno }).sort({ date: -1, time: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs.', details: error.message });
  }
};