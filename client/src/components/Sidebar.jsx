import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  if (!user) return null;

  const linkStyle = {
    display: 'block',
    color: '#e0e0e0',
    textDecoration: 'none',
    padding: '12px 15px',
    marginBottom: '8px',
    borderRadius: '6px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    transition: 'background-color 0.2s'
  };

  return (
    <div style={{ 
      width: '250px', 
      backgroundColor: '#001a35', // Slightly darker blue than the header
      color: 'white', 
      padding: '20px',
      height: '100%',
      boxSizing: 'border-box',
      borderRight: '1px solid rgba(255,255,255,0.1)'
    }}>
      <h3 style={{ marginBottom: '25px', fontSize: '0.9rem', color: '#88a4c3', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Operational Tools
      </h3>
      
      <Link to="/duty-roster" style={linkStyle}>Duty Roster</Link>
      <Link to="/leaves" style={linkStyle}>Leave Management</Link>
      <Link to="/short-leaves" style={linkStyle}>Short Leave Management</Link>
      <Link to="/apprentice-panel" style={linkStyle}>Apprentice Panel</Link>
      <Link to="/attendance-directory" style={linkStyle}>Attendance Directory</Link>
      {user?.role === 'executive' && (
        <Link to="/leave-bank" style={linkStyle}>Leave Bank (OPE)</Link>
      )}
      
      {user?.isAdmin && (
        <Link to="/payroll" style={linkStyle}>Payroll View</Link> 
      )}
    </div>
  );
};

export default Sidebar;