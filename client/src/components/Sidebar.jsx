import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom'; // Combined imports!
import { useAuth } from '../context/AuthContext';

import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null; // Don't render sidebar if not logged in

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>IOCL Tracker</h2>
        <span className="user-badge">{user.role}</span>
      </div>

      <nav className="sidebar-nav">
        <ul>
          
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
              Dashboard
            </NavLink>
          </li>
          
          {/* Updated to NavLink for consistent active highlighting */}
          {user?.isAdmin && (
            <li>
              <NavLink to="/employees" className={({ isActive }) => isActive ? 'active' : ''}>
                Employee Directory
              </NavLink>
            </li>
          )}
          
          <li>
            <NavLink to="/daily-logs" className={({ isActive }) => isActive ? 'active' : ''}>
              Daily Logs
            </NavLink>
          </li>
          
          <li>
            <NavLink to="/duty-roster" className={({ isActive }) => isActive ? 'active' : ''}>
              Duty Roster
            </NavLink>
          </li>
          
          <li>
            <NavLink to="/attendance-directory" className={({ isActive }) => isActive ? 'active' : ''}>
              Attendance Directory
            </NavLink>
          </li>
          
          <li>
            <NavLink to="/payroll" className={({ isActive }) => isActive ? 'active' : ''}>
              Overtime / OPE
            </NavLink>
          </li>
          
          <li>
            <NavLink to="/short-leaves" className={({ isActive }) => isActive ? 'active' : ''}>
              Short Leaves
            </NavLink>
          </li>
          
          <li>
            <NavLink to="/leaves" className={({ isActive }) => isActive ? 'active' : ''}>
              Leave Management
            </NavLink>
          </li>

          {user?.role === 'executive' && (
            <li>
              <NavLink to="/leave-bank" className={({ isActive }) => isActive ? 'active' : ''}>
                Leave Bank (OPE)
              </NavLink>
            </li>
          )}
          
          {/* Admin Only Routes */}
          {user.isAdmin && (
            <>
              <li className="nav-divider">Admin Tools</li>
              <li>
                <NavLink to="/apprentice-panel" className={({ isActive }) => isActive ? 'active' : ''}>
                  Apprentice Training
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <strong>{user.name}</strong>
          <small>{user.empno}</small>
        </div>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>
    </aside>
  );
};

export default Sidebar;