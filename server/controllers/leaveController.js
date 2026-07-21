const Leave = require('../models/Leave');

// 1. Apply for Leave
exports.applyLeave = async (req, res) => {
  try {
    const { startDate, endDate, leaveType, reason } = req.body;
    
    const newLeave = new Leave({
      empno: req.user.empno,
      startDate,
      endDate,
      leaveType,
      reason
    });

    await newLeave.save();
    res.status(201).json({ message: 'Leave application submitted successfully!', leave: newLeave });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit leave application.' });
  }
};

// 2. Fetch Leaves (Smart: Admins see all, Employees see own)
exports.getLeaves = async (req, res) => {
  try {
    const filter = req.user.isAdmin ? {} : { empno: req.user.empno };
    const leaves = await Leave.find(filter).sort({ createdAt: -1 });
    res.status(200).json(leaves);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leaves.' });
  }
};

// 3. Approve or Reject Leave (Admin Only)
exports.updateLeaveStatus = async (req, res) => {
  try {
    if (!req.user.isAdmin) return res.status(403).json({ error: 'Admins only.' });

    const { leaveId, status } = req.body;
    
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const updatedLeave = await Leave.findByIdAndUpdate(
      leaveId,
      { status, approvedBy: req.user.empno },
      { new: true }
    );

    res.status(200).json({ message: `Leave ${status.toLowerCase()} successfully!`, leave: updatedLeave });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update leave status.' });
  }
};