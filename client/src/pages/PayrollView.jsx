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

  // --- NEW: CSV Export Function ---
  const handleExportCSV = () => {
    // 1. Create the CSV headers
    const headers = ['EMPNO', 'Role', 'Gross OT/OPE', 'Late Deductions', 'SL Mins', 'SL Deductions', 'Net Payout', 'Status'];
    
    // 2. Map the data to match the headers
    const csvRows = payrollData.map(row => {
      const gross = row.role === 'executive' ? row.opeTotal.toFixed(2) : row.totalOTPay.toFixed(2);
      const status = row.isReported ? 'REPORTED (SL > 1Hr)' : 'OK';
      
      return [
        row.empno,
        row.role,
        gross,
        row.totalLatePenalties.toFixed(2),
        row.totalShortLeaveMins,
        row.shortLeaveDeduction.toFixed(2),
        row.netPayout.toFixed(2),
        status
      ].join(','); // Join each column with a comma
    });

    // 3. Combine headers and rows
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    
    // 4. Create a downloadable Blob
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `IOCL_Payroll_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user?.isAdmin) return <p style={{ padding: '2rem' }}>Access Denied.</p>;
  if (loading) return <p style={{ padding: '2rem' }}>Loading payroll data...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      {/* Header Area with Export Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Company Net Payroll & Penalty Report</h2>
        <button 
          onClick={handleExportCSV}
          style={{
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          📥 Download CSV
        </button>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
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
            <tr key={idx} style={{ borderBottom: '1px solid #ddd', backgroundColor: 'white' }}>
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