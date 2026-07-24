import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ShortLeaveManager = () => {
  const { user } = useAuth();
  const [reportedLogs, setReportedLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [penaltyInputs, setPenaltyInputs] = useState({});

  const fetchReportedLogs = async () => {
    try {
      const response = await api.get('/logs/reported'); // Adjust path based on your route setup
      setReportedLogs(response.data);
    } catch (error) {
      console.error("Failed to fetch reports", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) fetchReportedLogs();
  }, [user]);

  const handleAction = async (logId, action) => {
    const customPenalty = penaltyInputs[logId] || 0;
    
    if (action === 'penalize' && customPenalty <= 0) {
      return alert("Please enter a valid penalty amount.");
    }

    try {
      await api.post('/logs/resolve-report', { logId, action, customPenalty });
      alert(`Action successful: Violation ${action === 'dismiss' ? 'Dismissed' : 'Penalized'}`);
      fetchReportedLogs(); // Refresh the list to remove the resolved item
    } catch (error) {
      alert("Failed to process action.");
    }
  };

  const handleInputChange = (logId, value) => {
    setPenaltyInputs(prev => ({ ...prev, [logId]: value }));
  };

  if (!user?.isAdmin) return <p style={{ padding: '2rem' }}>Access Denied.</p>;
  if (loading) return <p style={{ padding: '2rem' }}>Loading Action Center...</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Action Center: Short Leave Violations</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Review employees who exceeded the 1-hour out-of-plant limit during their shift. You can dismiss the warning or apply a manual financial deduction.
      </p>

      {reportedLogs.length === 0 ? (
        <div style={{ backgroundColor: '#e2f0e5', padding: '20px', borderRadius: '8px', border: '1px solid #28a745', color: '#155724' }}>
          <strong>All Clear!</strong> There are no unresolved Short Leave violations.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {reportedLogs.map(log => {
            // Find the longest short leave that caused the flag
            const worstLeave = log.shortLeaves?.reduce((prev, current) => 
              (prev.durationMinutes > current.durationMinutes) ? prev : current
            , { durationMinutes: 0 });

            return (
              <div key={log._id} style={{ 
                backgroundColor: 'white', 
                border: '1px solid #dc3545', 
                borderLeft: '5px solid #dc3545',
                borderRadius: '8px', 
                padding: '20px', 
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap'
              }}>
                <div>
                  <h3 style={{ margin: '0 0 10px 0', color: '#002147' }}>{log.empno}</h3>
                  <p style={{ margin: '5px 0' }}><strong>Date of Violation:</strong> {log.date}</p>
                  <p style={{ margin: '5px 0', color: '#dc3545' }}>
                    <strong>Longest Break:</strong> {worstLeave?.durationMinutes || '60+'} minutes
                  </p>
                </div>
                
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: '10px' }}>
                  {/* Dismiss Button */}
                  <button 
                    onClick={() => handleAction(log._id, 'dismiss')}
                    style={{ backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Dismiss
                  </button>

                  <div style={{ borderLeft: '1px solid #ddd', height: '40px' }}></div>

                  {/* Penalize Section */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 'bold' }}>₹</span>
                    <input 
                      type="number" 
                      placeholder="Amount" 
                      style={{ padding: '8px', width: '80px', borderRadius: '4px', border: '1px solid #ccc' }}
                      value={penaltyInputs[log._id] || ''}
                      onChange={(e) => handleInputChange(log._id, e.target.value)}
                    />
                    <button 
                      onClick={() => handleAction(log._id, 'penalize')}
                      style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Apply Fine
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ShortLeaveManager;