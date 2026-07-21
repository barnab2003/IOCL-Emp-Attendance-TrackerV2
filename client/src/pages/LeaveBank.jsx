import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const LeaveBank = () => {
  const { user } = useAuth();
  const [availableOpes, setAvailableOpes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [targetDates, setTargetDates] = useState({});

  const fetchOpes = async () => {
    try {
      const response = await api.get('/ope/available');
      setAvailableOpes(response.data);
    } catch (error) {
      console.error('Failed to fetch OPEs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'executive') fetchOpes();
  }, [user]);

  const handleDateChange = (opeDate, value) => {
    setTargetDates(prev => ({ ...prev, [opeDate]: value }));
  };

  const handleRedeem = async (originalOpeDate) => {
    const targetLeaveDate = targetDates[originalOpeDate];
    if (!targetLeaveDate) return alert('Please select a date for your holiday.');

    try {
      await api.post('/ope/redeem', { originalOpeDate, targetLeaveDate });
      alert('Holiday successfully scheduled! Check your Duty Roster.');
      fetchOpes(); // Refresh the bank
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to redeem holiday.');
    }
  };

  if (user?.role !== 'executive') return <p style={{ padding: '2rem' }}>This feature is for Executives only.</p>;
  if (loading) return <p style={{ padding: '2rem' }}>Loading Leave Bank...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Executive OPE Leave Bank</h2>
      <p style={{ color: '#555', marginBottom: '20px' }}>
        Redeem your earned OPE days for a scheduled holiday. Unused OPEs older than 60 days will automatically convert to a ₹1205 salary payout.
      </p>

      {availableOpes.length === 0 ? (
        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}>
          <strong>No available OPEs.</strong> You currently have no unredeemed OPE credits in your bank.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {availableOpes.map(ope => (
            <div key={ope._id} style={{ border: '1px solid #002147', borderRadius: '8px', padding: '15px', backgroundColor: 'white', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              <h3 style={{ marginTop: 0, color: '#002147' }}>Earned: {ope.date}</h3>
              <p style={{ margin: '5px 0' }}><strong>Hours Worked:</strong> {ope.totalHours}</p>
              <p style={{ margin: '5px 0', color: 'green', fontWeight: 'bold' }}>Status: Valid (Under 60 days)</p>
              
              <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Select Holiday Date:</label>
                <input 
                  type="date" 
                  style={{ width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' }}
                  onChange={(e) => handleDateChange(ope.date, e.target.value)}
                />
                <button 
                  onClick={() => handleRedeem(ope.date)}
                  style={{ width: '100%', backgroundColor: '#28a745', color: 'white', padding: '10px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Redeem Holiday
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeaveBank;