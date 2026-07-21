import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ShortLeaveManager = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchShortLeaves = async () => {
    try {
      setLoading(true);
      const response = await api.get('/short-leaves');
      setRecords(response.data);
    } catch (error) {
      console.error('Failed to fetch short leaves', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchShortLeaves();
  }, [user]);

  const handleStatusUpdate = async (recordId, shortLeaveId, status) => {
    try {
      await api.put('/short-leaves/status', { recordId, shortLeaveId, status });
      fetchShortLeaves(); // Refresh the table
    } catch (error) {
      alert('Failed to update status.');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>{user?.isAdmin ? 'Company Mid-Shift / Short Leave Manager' : 'My Short Leaves'}</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        This module tracks instances where employees punched OUT and back IN during their scheduled shift.
      </p>

      {loading ? <p>Loading data...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              {user?.isAdmin && <th style={{ padding: '10px' }}>EMPNO</th>}
              <th style={{ padding: '10px' }}>Date</th>
              <th style={{ padding: '10px' }}>Left At</th>
              <th style={{ padding: '10px' }}>Returned At</th>
              <th style={{ padding: '10px' }}>Duration (Mins)</th>
              <th style={{ padding: '10px' }}>Status</th>
              {user?.isAdmin && <th style={{ padding: '10px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {records.length > 0 ? records.map((record) => (
              // Because one day might have multiple short leaves, we map through the array
              record.shortLeaves.map((sl) => (
                <tr key={sl._id} style={{ borderBottom: '1px solid #ccc' }}>
                  {user?.isAdmin && <td style={{ padding: '10px', fontWeight: 'bold' }}>{record.empno}</td>}
                  <td style={{ padding: '10px' }}>{record.date}</td>
                  <td style={{ padding: '10px', color: 'red' }}>{sl.outTime}</td>
                  <td style={{ padding: '10px', color: 'green' }}>{sl.inTime}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{sl.durationMinutes} mins</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{
                      fontWeight: 'bold',
                      color: sl.status === 'Authorized' ? 'green' : sl.status === 'Unauthorized' ? 'red' : '#ff9800'
                    }}>
                      {sl.status || 'Pending'}
                    </span>
                  </td>
                  {user?.isAdmin && (
                    <td style={{ padding: '10px' }}>
                      {(!sl.status || sl.status === 'Pending') ? (
                        <>
                          <button onClick={() => handleStatusUpdate(record._id, sl._id, 'Authorized')} style={{ backgroundColor: 'green', color: 'white', border: 'none', padding: '5px 10px', marginRight: '5px', cursor: 'pointer', borderRadius: '3px' }}>Authorize</button>
                          <button onClick={() => handleStatusUpdate(record._id, sl._id, 'Unauthorized')} style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '3px' }}>Reject</button>
                        </>
                      ) : (
                        <span style={{ fontSize: '0.9rem', color: '#666' }}>Processed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )) : (
              <tr>
                <td colSpan={user?.isAdmin ? 7 : 6} style={{ padding: '20px', textAlign: 'center' }}>No short leaves detected.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ShortLeaveManager;