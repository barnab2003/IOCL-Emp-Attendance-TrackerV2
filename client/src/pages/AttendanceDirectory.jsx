import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
// import './AttendanceDirectory.css'; // Make sure your CSS is imported!

const AttendanceDirectory = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth(); // Get the current user to check their role

  useEffect(() => {
    const fetchDirectory = async () => {
      try {
        // Smart routing: Admins get everything, normal users get only their own
        const endpoint = user?.isAdmin ? '/attendance/all-directory' : '/attendance/my-directory';
        
        const response = await api.get(endpoint);
        setRecords(response.data);
      } catch (error) {
        console.error('Failed to fetch directory', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDirectory();
    }
  }, [user]);

  return (
    <div className="directory-container" style={{ padding: '2rem' }}>
      <h2>{user?.isAdmin ? 'Company Attendance Directory' : 'My Attendance Directory'}</h2>
      
      {loading ? (
        <p>Loading records...</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              {/* Admins need to see WHO the record belongs to */}
              {user?.isAdmin && <th style={{ padding: '10px' }}>EMPNO</th>}
              <th style={{ padding: '10px' }}>Date</th>
              <th style={{ padding: '10px' }}>Punch In</th>
              <th style={{ padding: '10px' }}>Punch Out</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px' }}>Late (Mins)</th>
            </tr>
          </thead>
          <tbody>
            {records.length > 0 ? (
              records.map((record, index) => (
                <tr key={record._id || index} style={{ borderBottom: '1px solid #ccc' }}>
                  {/* Show EMPNO only for Admins */}
                  {user?.isAdmin && <td style={{ padding: '10px', fontWeight: 'bold' }}>{record.empno}</td>}
                  <td style={{ padding: '10px' }}>{record.date}</td>
                  <td style={{ padding: '10px' }}>{record.punchIn || '--:--'}</td>
                  <td style={{ padding: '10px' }}>{record.punchOut || '--:--'}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      backgroundColor: record.status === 'Present' ? '#e8f5e9' : '#ffebee',
                      color: record.status === 'Present' ? '#2e7d32' : '#c62828'
                    }}>
                      {record.status}
                      {record.noShowMissingLog && <span style={{ fontSize: '0.8em', display: 'block' }}>(No Log)</span>}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    {/* FIXED: changed 'log' to 'record' */}
                    {record.lateMinutes > 0 ? (
                      <span style={{ color: '#dc3545', fontWeight: 'bold' }}>
                        {record.lateMinutes} mins
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={user?.isAdmin ? 6 : 5} style={{ padding: '20px', textAlign: 'center' }}>
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AttendanceDirectory;