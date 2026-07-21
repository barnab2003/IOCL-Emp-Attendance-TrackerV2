const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedTestUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to Database...');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const testUsers = [
      {
        empno: 'EMP001',
        name: 'Normal Employee Test',
        password: hashedPassword,
        role: 'employee',
        salaryRate: 30000, // Basic Pay for OT math
        basicDelay: 200,   // Delay rate for OT math
        isAdmin: false
      },
      {
        empno: 'EXEC001',
        name: 'Executive Test',
        password: hashedPassword,
        role: 'executive',
        isAdmin: false
      },
      {
        empno: 'APP001',
        name: 'Apprentice Test',
        password: hashedPassword,
        role: 'apprentice',
        isAdmin: false,
        trainingDetails: {
          startDate: new Date('2026-01-01'),
          endDate: new Date('2026-12-31'),
          status: 'active'
        }
      }
    ];

    for (const userData of testUsers) {
      const exists = await User.findOne({ empno: userData.empno });
      if (!exists) {
        await User.create(userData);
        console.log(`Created test user: ${userData.empno}`);
      } else {
        console.log(`User ${userData.empno} already exists.`);
      }
    }

    console.log('SUCCESS: All test users seeded!');
    process.exit();
  } catch (error) {
    console.error('Error seeding test users:', error);
    process.exit(1);
  }
};

seedTestUsers();