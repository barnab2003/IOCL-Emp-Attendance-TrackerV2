const Attendance = require('../models/Attendance');

// Fetch all attendance records that contain at least one short leave
exports.getShortLeaves = async (req, res) => {
  try {
    // MongoDB query: Find records where the shortLeaves array is not empty
    const filter = { 'shortLeaves.0': { $exists: true } };
    
    // If it's a normal employee, only show their own short leaves
    if (!req.user.isAdmin) {
      filter.empno = req.user.empno;
    }

    const records = await Attendance.find(filter).sort({ date: -1, empno: 1 });
    res.status(200).json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch short leaves.' });
  }
};

// Admin approves or rejects a specific short leave
exports.updateShortLeaveStatus = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });

    const { recordId, shortLeaveId, status } = req.body;

    if (!['Authorized', 'Unauthorized'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    // Update the specific short leave inside the array using MongoDB's $set
    await Attendance.updateOne(
      { _id: recordId, 'shortLeaves._id': shortLeaveId },
      { $set: { 'shortLeaves.$.status': status } }
    );

    res.status(200).json({ message: `Short leave marked as ${status}.` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update short leave.' });
  }
};