import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './ApprenticePanel.css';

const ApprenticePanel = () => {
  const [apprentices, setApprentices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Edit Form State
  const [editingEmpno, setEditingEmpno] = useState(null);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    status: 'pending',
    adminRemarks: ''
  });

  const fetchApprentices = async () => {
    try {
      const response = await api.get('/admin/apprentices');
      setApprentices(response.data);
    } catch (error) {
      console.error('Failed to fetch apprentices', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprentices();
  }, []);

  const handleEditClick = (apprentice) => {
    setEditingEmpno(apprentice.empno);
    setFormData({
      startDate: apprentice.trainingDetails?.startDate ? apprentice.trainingDetails.startDate.split('T')[0] : '',
      endDate: apprentice.trainingDetails?.endDate ? apprentice.trainingDetails.endDate.split('T')[0] : '',
      status: apprentice.trainingDetails?.status || 'pending',
      adminRemarks: apprentice.trainingDetails?.adminRemarks || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingEmpno(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/apprentices/${editingEmpno}/training`, formData);
      setEditingEmpno(null);
      fetchApprentices(); // Refresh data
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update training details.');
    }
  };

  return (
    <div className="panel-container">
      <header className="page-header">
        <h2>Apprentice Training Administration</h2>
        <p>Manage training cycles, extensions, and evaluations for apprentices.</p>
      </header>

      <section className="table-section">
        {loading ? (
          <p>Loading apprentice records...</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>EMPNO</th>
                <th>Name</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {apprentices.length > 0 ? (
                apprentices.map((apprentice) => (
                  <tr key={apprentice.empno}>
                    <td>{apprentice.empno}</td>
                    <td>{apprentice.name}</td>
                    
                    {/* Render Form if editing, else render Data */}
                    {editingEmpno === apprentice.empno ? (
                      <td colSpan="5" className="edit-form-cell">
                        <form className="edit-form" onSubmit={handleUpdate}>
                          <input 
                            type="date" 
                            value={formData.startDate} 
                            onChange={(e) => setFormData({...formData, startDate: e.target.value})} 
                            required 
                          />
                          <input 
                            type="date" 
                            value={formData.endDate} 
                            onChange={(e) => setFormData({...formData, endDate: e.target.value})} 
                            required 
                          />
                          <select 
                            value={formData.status} 
                            onChange={(e) => setFormData({...formData, status: e.target.value})}
                          >
                            <option value="pending">Pending</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="extended">Extended</option>
                            <option value="terminated">Terminated</option>
                          </select>
                          <input 
                            type="text" 
                            value={formData.adminRemarks} 
                            onChange={(e) => setFormData({...formData, adminRemarks: e.target.value})} 
                            placeholder="Admin remarks..." 
                          />
                          <div className="form-actions">
                            <button type="submit" className="btn-save">Save</button>
                            <button type="button" className="btn-cancel" onClick={handleCancelEdit}>Cancel</button>
                          </div>
                        </form>
                      </td>
                    ) : (
                      <>
                        <td>{apprentice.trainingDetails?.startDate ? new Date(apprentice.trainingDetails.startDate).toLocaleDateString() : 'N/A'}</td>
                        <td>{apprentice.trainingDetails?.endDate ? new Date(apprentice.trainingDetails.endDate).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <span className={`training-badge ${apprentice.trainingDetails?.status || 'pending'}`}>
                            {apprentice.trainingDetails?.status || 'Pending'}
                          </span>
                        </td>
                        <td className="remarks-cell">{apprentice.trainingDetails?.adminRemarks || '-'}</td>
                        <td>
                          <button className="btn-edit" onClick={() => handleEditClick(apprentice)}>Manage</button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">No apprentices found in the system.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default ApprenticePanel;