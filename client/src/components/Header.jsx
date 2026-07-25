import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Do not render the header on the login screen
  if (!user) return null; 

  return (
    <header style={{ 
      backgroundColor: '#002147', // IOCL Corporate Blue
      color: 'white', 
      padding: '10px 20px', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      zIndex: 10
    }}>
      {/* LEFT: Branding */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        {/* Make sure you drop an 'iocl-logo.png' into your public folder! */}
        <img 
          src="/iocl-logo.png" 
          alt="IOCL Logo" 
          style={{ height: '45px', backgroundColor: 'white', borderRadius: '50%', padding: '2px' }} 
          onError={(e) => { e.target.style.display = 'none'; }} // Hides image box if logo is missing
        />
        <h1 style={{ fontSize: '1.4rem', margin: 0, letterSpacing: '0.5px' }}>
          Human Resource Management System
        </h1>
      </div>
      
      {/* RIGHT: Navigation & Logout */}
      <nav style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Dashboard</Link>
        
        {/* Assuming your directory is Admin only, adjust if needed */}
        {user?.isAdmin && (
          <Link to="/employees" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Employee Directory</Link>
        )}
        
        <Link to="/daily-logs" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Daily Logs</Link>
        {user?.isAdmin && (
          <Link to="/plant-availability" style={{ color: 'white', textDecoration: 'none', fontWeight: '500' }}>Live Tracker</Link>
        )}
        <button 
          onClick={handleLogout} 
          style={{ 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '4px', 
            cursor: 'pointer',
            fontWeight: 'bold',
            marginLeft: '15px',
            transition: 'background-color 0.2s'
          }}>
          Logout
        </button>
      </nav>
    </header>
  );
};

export default Header;