import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './EmployeeDirectory.css';

const EmployeeDirectory = () => {
  const { user } = useAuth();
  
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [empDetails, setEmpDetails] = useState({ attendance: [], roster: [], leaves: [] });
  const [timeFilter, setTimeFilter] = useState('1M'); 
  const [customDates, setCustomDates] = useState({ start: '', end: '' });
  const [loading, setLoading] = useState(false);

  // New CRUD States
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ 
    empno: '', name: '', password: '', role: 'employee', 
    department: 'MECH', salaryRate: 0, basicDelay: 0 
  });
  const fetchEmployees = () => {
    api.get('/users').then(res => setEmployees(res.data)).catch(console.error);
  };

  useEffect(() => {
    if (user?.isAdmin && !selectedEmp) fetchEmployees();
  }, [user, selectedEmp]);

  useEffect(() => {
    if (!selectedEmp) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        let start = '', end = '';
        const today = new Date();
        if (timeFilter !== 'CUSTOM') {
          end = today.toISOString().split('T')[0];
          const d = new Date(today);
          if (timeFilter === '1D') d.setDate(d.getDate() - 1);
          if (timeFilter === '1W') d.setDate(d.getDate() - 7);
          if (timeFilter === '1M') d.setMonth(d.getMonth() - 1);
          if (timeFilter === '1Y') d.setFullYear(d.getFullYear() - 1);
          start = d.toISOString().split('T')[0];
        } else {
          start = customDates.start;
          end = customDates.end;
        }
        if (start && end) {
          const res = await api.get(`/users/${selectedEmp.empno}/details?startDate=${start}&endDate=${end}`);
          setEmpDetails(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [selectedEmp, timeFilter, customDates]);

  // CRUD Handlers
  const handleSaveUser = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/users/${formData.empno}`, { name: formData.name, role: formData.role });
        alert('Employee updated!');
      } else {
        await api.post('/users', formData);
        alert('Employee registered!');
      }
      setShowForm(false);
      fetchEmployees();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to save user.');
    }
  };

  const handleDelete = async (empno) => {
    if (window.confirm(`Are you sure you want to permanently delete ${empno}?`)) {
      try {
        await api.delete(`/users/${empno}`);
        alert('Employee deleted.');
        fetchEmployees();
      } catch (error) {
        alert('Failed to delete employee.');
      }
    }
  };

  const openEdit = (emp) => {
    setFormData({ 
      empno: emp.empno, 
      name: emp.name, 
      password: '', 
      role: emp.role,
      department: emp.department || 'MECH',
      salaryRate: emp.salaryRate || 0,
      basicDelay: emp.basicDelay || 0
    });
    setIsEditing(true);
    setShowForm(true);
  };

  if (!user?.isAdmin) return <p style={{ padding: '2rem' }}>Access Denied. Admins only.</p>;

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.empno.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ================= VIEW 1: MASTER LIST =================
  if (!selectedEmp) {
    return (
      <div className="emp-directory-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Company Employee Directory</h2>
          <button 
            style={{ backgroundColor: '#002147', color: 'white', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}
            onClick={() => { setShowForm(!showForm); setIsEditing(false); setFormData({ empno: '', name: '', password: '', role: 'employee' }); }}
          >
            {showForm ? 'Cancel' : '+ Register Employee'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <form onSubmit={handleSaveUser} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>EMPNO</label>
              <input type="text" required disabled={isEditing} value={formData.empno} onChange={e => setFormData({...formData, empno: e.target.value.toUpperCase()})} />
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Full Name</label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            {!isEditing && (
              <div>
                <label style={{ display: 'block', fontWeight: 'bold' }}>Password</label>
                <input type="password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
            )}
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Role</label>
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                <option value="employee">Employee</option>
                <option value="executive">Executive</option>
                <option value="apprentice">Apprentice</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Dept</label>
              <select value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                {['MECH', 'CIVIL', 'QC', 'TS', 'INSP', 'MSC', 'ES', 'F&S', 'HSC', 'PSM', 'FIN', 'MEO', 'HR', 'IS', 'VIG', 'MKT', 'PROD', 'PSU', 'EM', 'INST'].map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Daily Salary (₹)</label>
              <input type="number" required value={formData.salaryRate} onChange={e => setFormData({...formData, salaryRate: e.target.value})} style={{ width: '100px' }}/>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 'bold' }}>Basic Delay (Mins)</label>
              <input type="number" required value={formData.basicDelay} onChange={e => setFormData({...formData, basicDelay: e.target.value})} style={{ width: '100px' }}/>
            </div>


            <button type="submit" style={{ backgroundColor: 'green', color: 'white', padding: '8px 15px', cursor: 'pointer' }}>
              {isEditing ? 'Update User' : 'Create User'}
            </button>
          </form>
        )}

        <input 
          type="text" 
          placeholder="Search by Name or EMPNO..." 
          className="search-box"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <table className="emp-table">
          <thead>
            <tr>
              <th>EMPNO</th>
              <th>Name</th>
              <th>Dept</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map(emp => (
              <tr key={emp._id}>
                <td style={{ fontWeight: 'bold' }}>{emp.empno}</td>
                <td>{emp.name}</td>
                <td style={{ fontWeight: 'bold' }}>{emp.department}</td>
                <td style={{ textTransform: 'capitalize' }}>{emp.role}</td>
                <td>
                  <button className="btn-view" style={{ marginRight: '10px' }} onClick={() => setSelectedEmp(emp)}>View Profile</button>
                  <button style={{ marginRight: '10px', padding: '6px', cursor: 'pointer' }} onClick={() => openEdit(emp)}>Edit</button>
                  <button style={{ backgroundColor: 'red', color: 'white', padding: '6px', cursor: 'pointer', border: 'none' }} onClick={() => handleDelete(emp.empno)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // ================= VIEW 2: DEEP-DIVE PROFILE (Kept the same as before) =================
  return (
    <div className="emp-directory-container">
      <button className="btn-back" onClick={() => setSelectedEmp(null)}>← Back to Directory</button>
      <div className="profile-header">
        <h2>{selectedEmp.name}</h2>
        <p>
          <strong>EMPNO:</strong> {selectedEmp.empno} | 
          <strong> Role:</strong> <span style={{ textTransform: 'capitalize' }}>{selectedEmp.role}</span> | 
          <strong> Dept:</strong> {selectedEmp.department}
        </p>
        <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#ccc' }}>
          Salary Rate: ₹{selectedEmp.salaryRate}/day | Allowable Delay: {selectedEmp.basicDelay} mins
        </p>
      </div>

      <div className="filter-controls">
        <strong>Time Range: </strong>
        {['1D', '1W', '1M', '1Y', 'CUSTOM'].map(filter => (
          <button key={filter} className={`btn-filter ${timeFilter === filter ? 'active' : ''}`} onClick={() => setTimeFilter(filter)}>
            {filter === '1D' ? '1 Day' : filter === '1W' ? '1 Week' : filter === '1M' ? '1 Month' : filter === '1Y' ? '1 Year' : 'Custom Range'}
          </button>
        ))}
      </div>

      {timeFilter === 'CUSTOM' && (
        <div className="custom-date-picker">
          <input type="date" value={customDates.start} onChange={e => setCustomDates({...customDates, start: e.target.value})} />
          <span> to </span>
          <input type="date" value={customDates.end} onChange={e => setCustomDates({...customDates, end: e.target.value})} />
        </div>
      )}

      {loading ? <p>Loading employee data...</p> : (
        <div className="details-grid">
          <div className="detail-card">
            <h3>Attendance Logs</h3>
            <ul>
              {empDetails.attendance.length > 0 ? empDetails.attendance.map(att => (
                <li key={att._id}><strong>{att.date}:</strong> {att.status} {att.lateMinutes > 0 && <span style={{color: 'red'}}>({att.lateMinutes} mins late)</span>}</li>
              )) : <li>No records found.</li>}
            </ul>
          </div>
          <div className="detail-card">
            <h3>Leaves Taken</h3>
            <ul>
              {empDetails.leaves.length > 0 ? empDetails.leaves.map(leave => (
                <li key={leave._id}><strong>{leave.startDate} to {leave.endDate}:</strong> {leave.leaveType} ({leave.status})</li>
              )) : <li>No leaves found.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDirectory;