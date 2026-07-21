import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const PayrollOPE = () => {
  const [payrollData, setPayrollData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPayroll = async () => {
      try {
        const response = await api.get('/payroll/calculate');
        setPayrollData(response.data);
      } catch (error) {
        console.error('Failed to fetch payroll data', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchPayroll();
  }, [user]);

  if (!user) return <p>Loading...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>{user.isAdmin ? 'Company OPE & Overtime Report' : 'My OPE & Overtime'}</h2>
      
      {loading ? <p>Calculating payouts...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>EMPNO</th>
              <th style={{ padding: '10px' }}>Name</th>
              <th style={{ padding: '10px' }}>Role</th>
              <th style={{ padding: '10px' }}>OPE Days ($\ge 12$ hrs)</th>
              <th style={{ padding: '10px' }}>OT Hours</th>
              <th style={{ padding: '10px' }}>Calculated Payout</th>
            </tr>
          </thead>
          <tbody>
            {payrollData.length > 0 ? payrollData.map((record, index) => (
              <tr key={index} style={{ borderBottom: '1px solid #ccc' }}>
                <td style={{ padding: '10px', fontWeight: 'bold' }}>{record.empno}</td>
                <td style={{ padding: '10px' }}>{record.name}</td>
                <td style={{ padding: '10px' }}>{record.role}</td>
                <td style={{ padding: '10px' }}>{record.opeDays > 0 ? record.opeDays : '-'}</td>
                <td style={{ padding: '10px' }}>{record.totalOTHours > 0 ? record.totalOTHours : '-'}</td>
                <td style={{ padding: '10px', fontWeight: 'bold', color: 'green' }}>
                  ₹ {record.role === 'Executive' ? record.opePayout : record.otPayout}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ padding: '20px', textAlign: 'center' }}>No eligible OPE/OT records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PayrollOPE;