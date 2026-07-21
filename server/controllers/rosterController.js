const Roster = require('../models/Roster');
const fs = require('fs');
const csv = require('csv-parser');

// 1. Fetch Roster
exports.getRoster = async (req, res) => {
  try {
    const query = req.user.isAdmin ? {} : { empno: req.user.empno };
    // Sorts by newest dates first
    const roster = await Roster.find(query).sort({ date: -1 }); 
    res.status(200).json(roster);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch roster' });
  }
};

// 2. Import CSV
exports.importRoster = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        for (const row of results) {
          // FIX: Convert the single CSV 'Shift' into the 'shifts' array
          const shiftValue = row.Shift ? row.Shift.trim() : 'G';
          await Roster.findOneAndUpdate(
            { empno: row.EMPNO, date: row.Date },
            { shifts: [shiftValue] }, 
            { upsert: true, returnDocument: 'after' }
          );
        }
        fs.unlinkSync(req.file.path);
        res.status(200).json({ message: 'Roster imported successfully' });
      } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({ error: 'Failed to import roster' });
      }
    });
};

// 3. Edit Existing Shifts (The Checkbox UI)
exports.updateShifts = async (req, res) => {
  try {
    const { empno, date, shifts } = req.body;
    await Roster.findOneAndUpdate(
      { empno, date },
      { shifts }, // Already an array from the frontend checkboxes
      { upsert: true, returnDocument: 'after' }
    );
    res.status(200).json({ message: 'Shifts updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update shifts' });
  }
};

// 4. Manual Add Form
exports.addManualRoster = async (req, res) => {
  try {
    const { empno, date, shift } = req.body;
    // FIX: Convert the dropdown 'shift' string into the 'shifts' array
    await Roster.findOneAndUpdate(
      { empno, date },
      { shifts: [shift] },
      { upsert: true, returnDocument: 'after' }
    );
    res.status(200).json({ message: 'Manual roster added' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add manual roster' });
  }
};