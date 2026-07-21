import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DutyRoster = () => {
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [manualRoster, setManualRoster] = useState({ empno: '', date: '', shift: 'G' });
  // Track an array of shifts for double-shift support
  const [editShifts, setEditShifts] = useState([]); 
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const availableShifts = ['A', 'B', 'C', 'G', 'OFF'];

  const fetchRoster = async () => {
    try {
      setLoading(true);
      const response = await api.get('/roster');
      setRoster(response.data);
    } catch (error) {
      console.error('Failed to fetch roster', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchRoster();
  }, [user]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setLoading(true);
      await api.post('/roster/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Roster successfully imported!');
      fetchRoster();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to import roster');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleEditClick = (record) => {
    setEditingId(record._id);
    setEditShifts(record.shifts || []);
  };

  const toggleShift = (shiftValue) => {
    if (editShifts.includes(shiftValue)) {
      setEditShifts(editShifts.filter(s => s !== shiftValue));
    } else {
      setEditShifts([...editShifts, shiftValue]);
    }
  };

  const handleSaveEdit = async (record) => {
    try {
      await api.put('/roster/update', {
        empno: record.empno,
        date: record.date,
        shifts: editShifts
      });
      setEditingId(null);
      fetchRoster();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update shifts');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    try {
      // FIX 1: Removed the "s" from rosters to match your server.js route perfectly
      await api.post('/roster/manual', manualRoster);
      
      alert('Roster entry saved successfully!');
      
      // FIX 2: Changed from fetchRosterData() to the correct function name
      fetchRoster(); 
      
      setManualRoster({ empno: '', date: '', shift: 'G' }); // Reset form
    } catch (error) {
      console.error("Full Error:", error);
      alert(`Failed to save: ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2>{user?.isAdmin ? 'Company Duty Roster' : 'My Duty Roster'}</h2>
        
        {user?.isAdmin && (
          <div>
            {/* Manual Entry Form */}
            {user?.isAdmin && (
              <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold' }}>EMPNO</label>
                  <input type="text" required value={manualRoster.empno} onChange={e => setManualRoster({...manualRoster, empno: e.target.value.toUpperCase()})} style={{ padding: '8px' }}/>
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold' }}>Date</label>
                  <input type="date" required value={manualRoster.date} onChange={e => setManualRoster({...manualRoster, date: e.target.value})} style={{ padding: '8px' }}/>
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold' }}>Shift</label>
                  <select value={manualRoster.shift} onChange={e => setManualRoster({...manualRoster, shift: e.target.value})} style={{ padding: '8px' }}>
                    <option value="G">General (G)</option>
                    <option value="A">Morning (A)</option>
                    <option value="B">Evening (B)</option>
                    <option value="C">Night (C)</option>
                  </select>
                </div>
                <button onClick={handleManualSubmit} style={{ backgroundColor: '#002147', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Add Roster
                </button>
              </div>
            )}
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef}
              style={{ display: 'none' }} 
              onChange={handleFileUpload} 
              id="roster-upload"
            />
            <label htmlFor="roster-upload" style={{
              backgroundColor: '#ffb300', color: '#002147', padding: '10px 20px', 
              cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px'
            }}>
              Import Roster (CSV)
            </label>
          </div>
        )}
      </div>

      {loading ? <p>Loading roster...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              {user?.isAdmin && <th style={{ padding: '10px' }}>EMPNO</th>}
              <th style={{ padding: '10px' }}>Date</th>
              <th style={{ padding: '10px' }}>Assigned Shifts</th>
              {user?.isAdmin && <th style={{ padding: '10px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {roster.length > 0 ? roster.map((record) => (
              <tr key={record._id} style={{ borderBottom: '1px solid #ccc' }}>
                {user?.isAdmin && <td style={{ padding: '10px', fontWeight: 'bold' }}>{record.empno}</td>}
                <td style={{ padding: '10px' }}>{record.date}</td>
                <td style={{ padding: '10px' }}>
                  {editingId === record._id ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      {availableShifts.map((s) => (
                        <label key={s} style={{ cursor: 'pointer' }}>
                          <input 
                            type="checkbox" 
                            checked={editShifts.includes(s)}
                            onChange={() => toggleShift(s)}
                            style={{ marginRight: '5px' }}
                          />
                          {s}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <span style={{ 
                      fontWeight: 'bold', 
                      color: record.shifts?.includes('OFF') ? 'red' : 'green' 
                    }}>
                      {record.shifts?.length > 0 ? record.shifts.join(' + ') : 'None'}
                    </span>
                  )}
                </td>
                {user?.isAdmin && (
                  <td style={{ padding: '10px' }}>
                    {editingId === record._id ? (
                      <>
                        <button onClick={() => handleSaveEdit(record)} style={{ marginRight: '10px', color: 'green', cursor: 'pointer' }}>Save</button>
                        <button onClick={() => setEditingId(null)} style={{ color: 'red', cursor: 'pointer' }}>Cancel</button>
                      </>
                    ) : (
                      <button onClick={() => handleEditClick(record)} style={{ padding: '5px 10px', cursor: 'pointer' }}>Edit</button>
                    )}
                  </td>
                )}
              </tr>
            )) : (
              <tr>
                <td colSpan={user?.isAdmin ? 4 : 2} style={{ padding: '20px', textAlign: 'center' }}>No roster data found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DutyRoster;