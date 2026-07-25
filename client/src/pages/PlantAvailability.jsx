import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const PlantAvailability = () => {
  const { user } = useAuth();
  
  // Default search filters: Today, from 00:00 to 23:59
  const today = new Date().toISOString().split('T')[0];
  const [filters, setFilters] = useState({
    date: today,
    startTime: '00:00',
    endTime: '23:59',
    role: 'all',
    department: 'all'
  });

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleInputChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert filters to query string
      const queryParams = new URLSearchParams(filters).toString();
      const response = await api.get(`/logs/plant-availability?${queryParams}`);
      setResults(response.data);
      setSearched(true);
    } catch (error) {
      console.error("Search failed", error);
      alert("Failed to fetch availability data.");
    } finally {
      setLoading(false);
    }
  };

  if (!user?.isAdmin) return <p style={{ padding: '2rem' }}>Access Denied.</p>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Live Plant Tracker & Availability</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Cross-reference attendance logs to see who was inside the plant during a specific time window.
      </p>

      {/* FILTER PANEL */}
      <form onSubmit={handleSearch} style={{ 
        backgroundColor: 'white', 
        padding: '20px', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        alignItems: 'end',
        marginBottom: '30px'
      }}>
        
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Date</label>
          <input type="date" name="date" value={filters.date} onChange={handleInputChange} required style={{ width: '100%', padding: '8px' }} />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>From Time</label>
          <input type="time" name="startTime" value={filters.startTime} onChange={handleInputChange} required style={{ width: '100%', padding: '8px' }} />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>To Time</label>
          <input type="time" name="endTime" value={filters.endTime} onChange={handleInputChange} required style={{ width: '100%', padding: '8px' }} />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Employee Type</label>
          <select name="role" value={filters.role} onChange={handleInputChange} style={{ width: '100%', padding: '8px' }}>
            <option value="all">All Roles</option>
            <option value="employee">Normal Employee</option>
            <option value="executive">Executive</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>Department</label>
          {/* Add or change your departments here */}
          <select name="department" value={filters.department} onChange={handleInputChange} style={{ width: '100%', padding: '8px' }}>
            <option value="all">All Departments</option>
            <option value="MECH">MECH</option>
            <option value="ELEC">ELEC</option>
            <option value="HR">HR</option>
            <option value="IT">IT</option>
          </select>
        </div>

        <button type="submit" style={{ 
          backgroundColor: '#002147', color: 'white', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', height: '35px' 
        }}>
          Search Log
        </button>
      </form>

      {/* RESULTS TABLE */}
      {loading ? <p>Scanning plant records...</p> : searched && (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <div style={{ padding: '15px 20px', backgroundColor: '#e2f0e5', borderBottom: '1px solid #c3e6cb', color: '#155724' }}>
            <strong>{results.length}</strong> personnel found inside the plant between <strong>{filters.startTime}</strong> and <strong>{filters.endTime}</strong>.
          </div>
          
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa', textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                <th style={{ padding: '12px 20px' }}>EMPNO</th>
                <th style={{ padding: '12px 20px' }}>Name</th>
                <th style={{ padding: '12px 20px' }}>Role</th>
                <th style={{ padding: '12px 20px' }}>Dept</th>
                <th style={{ padding: '12px 20px' }}>Punch In</th>
                <th style={{ padding: '12px 20px' }}>Punch Out</th>
              </tr>
            </thead>
            <tbody>
              {results.length > 0 ? (
                results.map((person, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px 20px', fontWeight: 'bold' }}>{person.empno}</td>
                    <td style={{ padding: '12px 20px' }}>{person.name}</td>
                    <td style={{ padding: '12px 20px', textTransform: 'capitalize' }}>{person.role}</td>
                    <td style={{ padding: '12px 20px' }}>{person.department}</td>
                    <td style={{ padding: '12px 20px', color: 'green' }}>{person.punchIn}</td>
                    <td style={{ padding: '12px 20px', color: person.punchOut === 'Still In Plant' ? 'red' : 'inherit' }}>
                      {person.punchOut}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                    No matching personnel found in the plant during this time window.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PlantAvailability;