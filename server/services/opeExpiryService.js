const Overtime = require('../models/Overtime');

exports.checkExpiredExecutiveHolidays = async () => {
  console.log('Checking for expired executive holidays...');
  const today = new Date();

  try {
    // Find unused holidays that have passed their 2-month expiry date
    const expiredOPEs = await Overtime.find({
      isExecutiveOPE: true,
      opeChoice: 'holiday',
      holidayUsed: false,
      holidayExpiryDate: { $lt: today },
      autoPaidToFollowingMonth: false
    });

    for (const ope of expiredOPEs) {
      // RULE: If unused for 2 months, automatically add Rs 1205 to salary[cite: 1]
      ope.autoPaidToFollowingMonth = true;
      ope.otAmountEarned = 1205; 
      await ope.save();
      
      console.log(`Converted expired holiday to Rs 1205 for executive ${ope.empno}`);
    }
  } catch (error) {
    console.error('Error processing expired OPEs:', error);
  }
};