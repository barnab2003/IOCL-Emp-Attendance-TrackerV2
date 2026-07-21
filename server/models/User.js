const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  empno: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true },
  password: { type: String, required: true }, // Hashed using bcrypt
  role: { 
    type: String, 
    required: true, 
    enum: ['employee', 'executive', 'apprentice', 'admin'] // <-- Add 'admin' here!
  },
  department: {
    type: String,
    required: true,
    enum: ['MECH', 'CIVIL', 'QC', 'TS', 'INSP', 'MSC', 'ES', 'F&S', 'HSC', 'PSM', 'FIN', 'MEO', 'HR', 'IS', 'VIG', 'MKT', 'PROD', 'PSU', 'EM', 'INST'],
    default: 'MECH'
  },
  salaryRate: { type: Number, required: true, default: 0 },
  basicDelay: { type: Number, required: true, default: 0 },
  isAdmin: { type: Boolean, default: false },
  
  // New Apprentice Training Logic
  trainingDetails: {
    startDate: { type: Date },
    endDate: { type: Date },
    status: { 
      type: String, 
      enum: ['pending', 'active', 'completed', 'extended', 'terminated'],
      default: 'pending'
    },
    adminRemarks: { type: String } // For admins to leave notes on performance or extensions
  }
}, { timestamps: true });

// Pre-save middleware to ensure training details only apply to apprentices
// Pre-save middleware to ensure training details only apply to apprentices
userSchema.pre('save', function() {
  if (this.role !== 'apprentice') {
    this.trainingDetails = undefined;
  }
  next();
});
module.exports = mongoose.model('User', userSchema);