const User = require('../models/User');

// @desc    Get all apprentices
// @route   GET /api/admin/apprentices
// @access  Admin
exports.getApprentices = async (req, res) => {
  try {
    const apprentices = await User.find({ role: 'apprentice' }).select('-password');
    res.status(200).json(apprentices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch apprentices.' });
  }
};

// @desc    Update apprentice training details
// @route   PUT /api/admin/apprentices/:empno/training
// @access  Admin
exports.updateTrainingDetails = async (req, res) => {
  try {
    const { empno } = req.params;
    const { startDate, endDate, status, adminRemarks } = req.body;

    const user = await User.findOneAndUpdate(
      { empno: empno.toUpperCase(), role: 'apprentice' },
      { 
        $set: { 
          'trainingDetails.startDate': startDate,
          'trainingDetails.endDate': endDate,
          'trainingDetails.status': status,
          'trainingDetails.adminRemarks': adminRemarks
        } 
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Apprentice not found.' });
    }

    res.status(200).json({ message: 'Training details updated successfully.', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update training details.', details: error.message });
  }
};