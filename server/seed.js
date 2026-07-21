const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Adjust path if your models are inside a server folder
require('dotenv').config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/iocl-tracker');
    
    // Clear existing users to prevent EMPNO conflicts
    await User.deleteMany({});
    console.log('Cleared old users.');

    const password = await bcrypt.hash('password123', 10);

    const testUsers = [
      {
        empno: 'ADMIN001', name: 'System Admin', role: 'admin',
        password, department: 'IS', salaryRate: 0, basicDelay: 0, isAdmin: true
      },
      {
        // To test standard Overtime formula: (basic + salary)/208
        empno: 'EMP001', name: 'Rahul Sharma', role: 'employee',
        password, department: 'MECH', salaryRate: 50000, basicDelay: 15000 
      },
      {
        // To test the 16.5+ hours "Absent" penalty
        empno: 'EMP002', name: 'Amit Patel', role: 'employee',
        password, department: 'PROD', salaryRate: 45000, basicDelay: 12000 
      },
      {
        // To test Executive OPE (₹1205) / Holiday logic
        empno: 'EXEC001', name: 'Priya Singh', role: 'executive',
        password, department: 'HR', salaryRate: 90000, basicDelay: 20000 
      }
    ];

    await User.insertMany(testUsers);
    console.log('Test users successfully seeded!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedUsers();