const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Generate JWT and set secure HTTP-only cookie
const generateTokenAndSetCookie = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '8h', // Aligns roughly with a standard shift
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  });
};

// @desc    Register a new user (employee, executive, or apprentice)
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const { empno, name, password, role, salaryRate, basicDelay, isAdmin } = req.body;

    // Check if employee number already exists
    const existingUser = await User.findOne({ empno: empno.toUpperCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Employee number already registered.' });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the user based on roles (employee, executive, apperentice)
    const newUser = await User.create({
      empno: empno.toUpperCase(),
      name,
      password: hashedPassword,
      role,
      salaryRate: salaryRate || 0,
      basicDelay: basicDelay || 0,
      isAdmin: isAdmin || false,
    });

    res.status(201).json({ 
      message: 'User registered successfully.',
      user: {
        empno: newUser.empno,
        name: newUser.name,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed.', details: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { empno, password } = req.body;

    // Find user by employee number
    const user = await User.findOne({ empno: empno.toUpperCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid employee number or password.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid employee number or password.' });
    }

    // Generate token and set cookie
    generateTokenAndSetCookie(res, user._id);

    res.status(200).json({
      message: 'Login successful.',
      user: {
        empno: user.empno,
        name: user.name,
        role: user.role,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed.', details: error.message });
  }
};

// @desc    Logout user & clear cookie
// @route   POST /api/auth/logout
exports.logoutUser = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0), // Expire the cookie immediately
  });
  res.status(200).json({ message: 'Logged out successfully.' });
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    // req.user is securely attached by the requireAuth middleware
    res.status(200).json({
      user: {
        empno: req.user.empno,
        name: req.user.name,
        role: req.user.role,
        isAdmin: req.user.isAdmin
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
};