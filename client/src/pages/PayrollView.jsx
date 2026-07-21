import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const PayrollView = () => {
  const { user } = useAuth();
  const [payrollData, setPayrollData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayroll = async () => {
      try {
        const [logsRes, usersRes] = await Promise.all([
          api.get('/logs/all-logs'),
          api.get('/users')
        ]);

        const logs = logsRes.data;
        const users = usersRes.data;
        const userMap = {};
        
        users.forEach(u => {
          userMap[u.empno] = { 
            name: u.name, 
            role: u.role, 
            hourlyRate: (u.basicDelay + u.salaryRate) / 208 
          };
        });

        const aggregated = {};

        logs.forEach(log => {
          const emp = log.empno;
          if (!aggregated[emp]) {
            aggregated[emp] = {
              empno: emp,
              name: userMap[emp]?.name || 'Unknown',
              role: userMap[emp]?.role || 'employee',
              totalOT: 0,
              totalOTPay: 0,
              opeDays: 0,
              opeTotal: 0,
              totalLatePenalties: 0,
              totalShortLeaveMins: 0,
              shortLeaveDeduction: 0,
              isReported: false
            };
          }

          // Add OT and OPE
          aggregated[emp].totalOT += (log.otHours || 0);
          aggregated[emp].totalOTPay += (log.otPay || 0);
          
          if (log.opeTriggered) {
            aggregated[emp].opeDays += 1;
            aggregated[emp].opeTotal += (log.opeAmount || 0);
          }

          // Add Late Penalties
          aggregated[emp].totalLatePenalties += (log.penaltyAmount || 0);

          // Flag if they were reported for a >60 min short leave
          if (log.isReported) aggregated[emp].isReported = true;

          // Sum up Short Leave Minutes
          if (log.shortLeaves && log.shortLeaves.length > 0) {
            log.shortLeaves.forEach(sl => {
              aggregated[emp].totalShortLeaveMins += (sl.durationMinutes || 0);
            });
          }
        });

        // Calculate final deductions (The 8-Hour Monthly Rule)
        Object.values(aggregated).forEach(emp => {
          if (emp.totalShortLeaveMins > 480) { // 8 hours * 60 mins
            // Deduct 1 hour of pay for every hour exceeded (example logic)
            const excessHours = (emp.totalShortLeaveMins - 480) / 60;
            emp.shortLeaveDeduction = excessHours * (userMap[emp.empno]?.hourlyRate || 0);
          }
          
          // Calculate Final Payout/Deduction
          const grossPay = emp.role === 'executive' ? emp.opeTotal : emp.totalOTPay;
          const totalDeductions = emp.totalLatePenalties + emp.shortLeaveDeduction;
          emp.netPayout = grossPay - totalDeductions;
        });

        setPayrollData(Object.values(aggregated));
      } catch (error) {
        console.error("Failed to fetch payroll", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (user?.isAdmin) fetchPayroll();
  }, [user]);

  if (!user?.isAdmin) return <p style={{ padding: '2rem' }}>Access Denied.</p>;
  if (loading) return <p style={{ padding: '2rem' }}>Loading payroll data...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Company Net Payroll & Penalty Report</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
            <th style={{ padding: '10px' }}>EMPNO</th>
            <th style={{ padding: '10px' }}>Role</th>
            <th style={{ padding: '10px' }}>Gross OT/OPE</th>
            <th style={{ padding: '10px' }}>Late Deductions</th>
            <th style={{ padding: '10px' }}>SL Mins (Limit: 480)</th>
            <th style={{ padding: '10px' }}>SL Deductions</th>
            <th style={{ padding: '10px' }}>Net Payout</th>
            <th style={{ padding: '10px' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {payrollData.map((row, idx) => (
            <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '10px', fontWeight: 'bold' }}>{row.empno}</td>
              <td style={{ padding: '10px', textTransform: 'capitalize' }}>{row.role}</td>
              <td style={{ padding: '10px', color: 'green' }}>
                ₹ {row.role === 'executive' ? row.opeTotal.toFixed(2) : row.totalOTPay.toFixed(2)}
              </td>
              <td style={{ padding: '10px', color: row.totalLatePenalties > 0 ? 'red' : 'inherit' }}>
                - ₹ {row.totalLatePenalties.toFixed(2)}
              </td>
              <td style={{ padding: '10px', color: row.totalShortLeaveMins > 480 ? 'red' : 'inherit' }}>
                {row.totalShortLeaveMins} mins
              </td>
              <td style={{ padding: '10px', color: row.shortLeaveDeduction > 0 ? 'red' : 'inherit' }}>
                - ₹ {row.shortLeaveDeduction.toFixed(2)}
              </td>
              <td style={{ padding: '10px', fontWeight: 'bold', color: row.netPayout < 0 ? 'red' : 'green' }}>
                ₹ {row.netPayout.toFixed(2)}
              </td>
              <td style={{ padding: '10px', color: 'red', fontWeight: 'bold' }}>
                {row.isReported ? 'REPORTED (SL > 1Hr)' : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PayrollView;