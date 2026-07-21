import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const LeaveManagement = () => {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    leaveType: 'Casual Leave',
    reason: ''
  });

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await api.get('/leave');
      setLeaves(response.data);
    } catch (error) {
      console.error('Failed to fetch leaves', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchLeaves();
  }, [user]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave/apply', formData);
      alert('Leave application submitted!');
      setFormData({ startDate: '', endDate: '', leaveType: 'Casual Leave', reason: '' });
      fetchLeaves();
    } catch (error) {
      alert('Failed to submit application.');
    }
  };

  const handleStatusUpdate = async (leaveId, status) => {
    try {
      await api.put('/leave/status', { leaveId, status });
      fetchLeaves();
    } catch (error) {
      alert('Failed to update status.');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Leave Management</h2>

      {/* Conditionally Render Form: Only normal employees see this */}
      {!user?.isAdmin && (
        <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
          <h3>Apply for Leave</h3>
          <form onSubmit={handleApply} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Start Date</label>
              <input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} style={{ padding: '8px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>End Date</label>
              <input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} style={{ padding: '8px' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Type</label>
              <select value={formData.leaveType} onChange={e => setFormData({...formData, leaveType: e.target.value})} style={{ padding: '8px' }}>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Earned Leave">Earned Leave</option>
                <option value="Holiday">Holiday</option>
              </select>
            </div>
            <div style={{ flex: '1', minWidth: '200px' }}>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Reason</label>
              <input type="text" required value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} placeholder="Brief description..." style={{ padding: '8px', width: '100%' }} />
            </div>
            <button type="submit" style={{ backgroundColor: '#002147', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
              Submit Application
            </button>
          </form>
        </div>
      )}

      {/* Leave History/Approvals Table */}
      <h3>{user?.isAdmin ? 'Pending Company Leave Requests' : 'My Leave History'}</h3>
      {loading ? <p>Loading...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
          <thead>
            <tr style={{ backgroundColor: '#002147', color: 'white', textAlign: 'left' }}>
              {user?.isAdmin && <th style={{ padding: '10px' }}>EMPNO</th>}
              <th style={{ padding: '10px' }}>Dates</th>
              <th style={{ padding: '10px' }}>Type</th>
              <th style={{ padding: '10px' }}>Reason</th>
              <th style={{ padding: '10px' }}>Status</th>
              {user?.isAdmin && <th style={{ padding: '10px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {leaves.length > 0 ? leaves.map((leave) => (
              <tr key={leave._id} style={{ borderBottom: '1px solid #ccc' }}>
                {user?.isAdmin && <td style={{ padding: '10px', fontWeight: 'bold' }}>{leave.empno}</td>}
                <td style={{ padding: '10px' }}>{leave.startDate} to {leave.endDate}</td>
                <td style={{ padding: '10px' }}>{leave.leaveType}</td>
                <td style={{ padding: '10px' }}>{leave.reason}</td>
                <td style={{ padding: '10px' }}>
                  <span style={{
                    fontWeight: 'bold',
                    color: leave.status === 'Approved' ? 'green' : leave.status === 'Rejected' ? 'red' : '#ff9800'
                  }}>
                    {leave.status}
                  </span>
                </td>
                {user?.isAdmin && (
                  <td style={{ padding: '10px' }}>
                    {leave.status === 'Pending' ? (
                      <>
                        <button onClick={() => handleStatusUpdate(leave._id, 'Approved')} style={{ backgroundColor: 'green', color: 'white', border: 'none', padding: '5px 10px', marginRight: '5px', cursor: 'pointer', borderRadius: '3px' }}>Approve</button>
                        <button onClick={() => handleStatusUpdate(leave._id, 'Rejected')} style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer', borderRadius: '3px' }}>Reject</button>
                      </>
                    ) : (
                      <span style={{ fontSize: '0.9rem', color: '#666' }}>Processed by {leave.approvedBy}</span>
                    )}
                  </td>
                )}
              </tr>
            )) : (
              <tr>
                <td colSpan={user?.isAdmin ? 6 : 4} style={{ padding: '20px', textAlign: 'center' }}>No leave applications found.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default LeaveManagement;