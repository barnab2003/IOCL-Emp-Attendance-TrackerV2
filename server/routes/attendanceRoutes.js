const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

const authMiddleware = require('../middlewares/requireAuth');
const requireAuth = authMiddleware.requireAuth || authMiddleware;

// Protect these routes
router.use(requireAuth);

// 1. Employee Route: See only their own data
router.get('/my-directory', async (req, res) => {
  try {
    const records = await Attendance.find({ empno: req.user.empno }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 2. ADMIN Route: See EVERYONE'S data
router.get('/all-directory', async (req, res) => {
  try {
    // Security check: Kick out non-admins
    if (!req.user.isAdmin) {
      return res.status(403).json({ error: 'Access denied. Admins only.' });
    }
    // Fetch all records, sorted by date (newest first), then by EMPNO
    const records = await Attendance.find().sort({ date: -1, empno: 1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper function to calculate real chart data
const calculateSummary = async (filter) => {
  const records = await Attendance.find(filter);
  let present = 0, absent = 0, late = 0, leave = 0;
  
  records.forEach(r => {
    if (r.status === 'Present') present++;
    else if (r.status === 'Late Entry') late++;
    else if (r.status === 'Short Leave') leave++;
    else if (r.status === 'Absent') absent++;
  });

  return [
    { name: 'Present', count: present },
    { name: 'Absent', count: absent },
    { name: 'Late Entry', count: late },
    { name: 'Short Leave', count: leave }
  ];
};

// 1. Employee Dashboard Stats
router.get('/my-summary', async (req, res) => {
  try {
    const chartData = await calculateSummary({ empno: req.user.empno });
    res.json(chartData);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// 2. Admin Dashboard Stats (Company-Wide)
router.get('/all-summary', async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only' });
    const chartData = await calculateSummary({}); // Empty filter = grab everyone's data
    res.json(chartData);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});
module.exports = router;