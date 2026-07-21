const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Roster = require('../models/Roster');
const bcrypt = require('bcryptjs');
// Get all employees for the directory list
exports.getAllUsers = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });
    // Fetch all users but exclude passwords
    const users = await User.find({}, '-password').sort({ empno: 1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
};

// Get detailed history for a specific employee
exports.getEmployeeDetails = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });
    
    const { empno } = req.params;
    const { startDate, endDate } = req.query;

    const user = await User.findOne({ empno }, '-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    // String comparison works perfectly since our dates are formatted as YYYY-MM-DD
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find({ empno, ...dateFilter }).sort({ date: -1 });
    const roster = await Roster.find({ empno, ...dateFilter }).sort({ date: -1 });
    
    // For leaves, check if the leave period overlaps with our requested date range
    const leaveFilter = { empno };
    if (startDate && endDate) {
      leaveFilter.startDate = { $lte: endDate };
      leaveFilter.endDate = { $gte: startDate };
    }
    const leaves = await Leave.find(leaveFilter).sort({ startDate: -1 });

    res.status(200).json({ user, attendance, roster, leaves });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch employee details.' });
  }
};

// Inside createUser:
exports.createUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });
    
    // 1. Extract the new fields from req.body
    const { empno, name, password, role, department, salaryRate, basicDelay } = req.body;
    
    const existing = await User.findOne({ empno });
    if (existing) return res.status(400).json({ error: 'EMPNO already exists.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 2. Pass the new fields to the new User object
    const newUser = new User({ 
      empno, 
      name, 
      password: hashedPassword, 
      role: role.toLowerCase(), 
      department,
      salaryRate: Number(salaryRate) || 0,
      basicDelay: Number(basicDelay) || 0,
      isAdmin: role.toLowerCase() === 'admin'
    });
    
    await newUser.save();
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user.' });
  }
};

// Inside updateUser:
exports.updateUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });
    const { empno } = req.params;
    
    // Extract new fields
    const { name, role, department, salaryRate, basicDelay } = req.body;

    // Update with new fields
    await User.findOneAndUpdate(
      { empno }, 
      { 
        name, 
        role: role.toLowerCase(),
        department,
        salaryRate: Number(salaryRate) || 0,
        basicDelay: Number(basicDelay) || 0
      }
    );
    res.status(200).json({ message: 'User updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user.' });
  }
};
exports.deleteUser = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });
    const { empno } = req.params;
    
    await User.findOneAndDelete({ empno });
    // Optional: Also delete their attendance, roster, and leave records here
    
    res.status(200).json({ message: 'User deleted completely.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
};