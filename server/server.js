const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
//const mongoSanitize = require('express-mongo-sanitize');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
require('dotenv').config();
const dashboardRoutes = require('./routes/dashboardRoutes');
const shortLeaveRoutes = require('./routes/shortLeaveRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const logsRoutes = require('./routes/logsRoutes');
const opeRoutes = require('./routes/opeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes'); // Add this
const { errorHandler } = require('./middlewares/errorHandler');
const rosterRoutes = require('./routes/rosterRoutes');
const payrollRoutes = require('./routes/payrollRoutes');
const app = express();

app.use(cors({
  origin: 'http://localhost:5173', // Exactly matching your React dev server
  credentials: true, // CRITICAL: Allows the secure HTTP-only cookies to pass
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 1. Global Security Middlewares
// 1. Global Security Middlewares
app.use(helmet()); // Sets secure HTTP headers
app.use(express.json({ limit: '10kb' })); // 1st: Parse the incoming data into JSON
//app.use(mongoSanitize()); // 2nd: Clean the parsed data to prevent NoSQL injection
app.use(cookieParser()); // Parses HTTP-only cookies securely
// 2. Strict CORS Configuration
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? [process.env.CLIENT_URL] 
  : ['http://localhost:5173']; // Default Vite dev port

// 2. Strict CORS Configuration

// 3. Brute-Force Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 500, // Increased to 500 so React hot-reloading doesn't trigger it
  message: 'Too many requests, please try again later.'
});
app.use('/api', apiLimiter);

// 4. Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Securely connected to MongoDB Atlas.'))
  .catch(err => console.error('Database connection error:', err));

// 5. Routes
app.use('/api/auth', authRoutes);
app.use('/api/logs', logsRoutes); // Add this
app.use('/api/attendance', attendanceRoutes); // Add this
app.use('/api/roster/', rosterRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/short-leaves', shortLeaveRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ope', opeRoutes);
// 6. Global Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`IOCL Server running on secure port ${PORT}`);
});