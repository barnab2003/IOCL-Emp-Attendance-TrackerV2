import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DailyLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const endpoint = user?.isAdmin ? '/logs/all-logs' : '/logs/my-logs';
      const response = await api.get(endpoint);
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchLogs();
  }, [user]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      // Send the file to the backend
      await api.post('/logs/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Logs successfully imported and calculated!');
      fetchLogs(); // Refresh the table automatically
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to import logs');
    } finally {
      // Reset the file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>{user?.isAdmin ? 'Company Daily Logs' : 'My Daily Logs'}</h2>
        
        {/* Only Admins can upload CSV files */}
        {user?.isAdmin && (
          <div>
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef}
              style={{ display: 'none' }} 
              onChange={handleFileUpload} 
              id="csv-upload"
            />
            <label htmlFor="csv-upload" style={{
              backgroundColor: '#ffb300', color: '#002147', padding: '10px 20px', 
              cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px'
            }}>
              Import Machine Logs (CSV)
            </label>
          </div>
        )}
      </div>
      
      {loading ? <p>Loading logs...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              {user?.isAdmin && <th style={{ padding: '10px' }}>EMPNO</th>}
              <th style={{ padding: '10px' }}>Date</th>
              <th style={{ padding: '10px' }}>Machine Punches</th>
            </tr>
          </thead>
          <tbody>
          {logs.map((log, idx) => (
            <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '10px', fontWeight: 'bold' }}>{log.empno}</td>
              <td style={{ padding: '10px' }}>{log.date}</td>
              <td style={{ padding: '10px', color: '#555', lineHeight: '1.5' }}>
                
                {/* Render the specific machine punches */}
                {log.machinePunches && log.machinePunches.length > 0 ? (
                  log.machinePunches.map((punch, i) => (
                    <div key={i} style={{ fontFamily: 'monospace' }}>{punch}</div>
                  ))
                ) : (
                  <>
                    <strong>IN:</strong> {log.punchIn || 'Missing'} <br />
                    <strong>OUT:</strong> {log.punchOut || 'Missing'}
                  </>
                )}
                
                {/* Keep the Short Leaves display! */}
                {log.shortLeaves && log.shortLeaves.length > 0 && (
                  <div style={{ fontSize: '0.85em', color: '#d9534f', marginTop: '5px' }}>
                    {log.shortLeaves.map((sl, i) => (
                      <span key={i}>[Short Leave: {sl.outTime} to {sl.inTime}] </span>
                    ))}
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
        </table>
      )}
    </div>
  );
};

export default DailyLogs;