import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DailyLogs from './pages/DailyLogs';
import DutyRoster from './pages/DutyRoster';
import AttendanceDirectory from './pages/AttendanceDirectory';
import PayrollView from './pages/PayrollView';
import LeaveManagement from './pages/LeaveManagement';
import ApprenticePanel from './pages/ApprenticePanel';
import ShortLeaveManagement from "./pages/ShortLeaveManager";
import EmployeeDirectory from './pages/EmployeeDirectory';
import LeaveBank from './pages/LeaveBank';
import PlantAvailability from './pages/PlantAvailability';
// A simple wrapper to protect routes
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const AppContent = () => {
  const { user } = useAuth();

  return (
    // Main App Container: Flex Column
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f4f6f9' }}>
      
      {/* Top Header shows only if user is logged in */}
      {user && <Header />}
      
      {/* Bottom Section: Flex Row (Sidebar + Main Content) */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* Sidebar only shows if user is logged in */}
        {user && <Sidebar />}
        
        {/* Main Scrollable Content Area */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/daily-logs" element={<ProtectedRoute><DailyLogs /></ProtectedRoute>} />
            <Route path="/duty-roster" element={<ProtectedRoute><DutyRoster /></ProtectedRoute>} />
            <Route path="/attendance-directory" element={<ProtectedRoute><AttendanceDirectory /></ProtectedRoute>} />
            <Route path="/payroll" element={<ProtectedRoute><PayrollView /></ProtectedRoute>} />
            <Route path="/leave-bank" element={<ProtectedRoute><LeaveBank /></ProtectedRoute>} />
            <Route path="/short-leaves" element={<ProtectedRoute><ShortLeaveManagement /></ProtectedRoute>} />
            <Route path="/leaves" element={<ProtectedRoute><LeaveManagement /></ProtectedRoute>} />
            <Route path="/apprentice-panel" element={<ProtectedRoute><ApprenticePanel /></ProtectedRoute>} />
            <Route path="/employees" element={<ProtectedRoute><EmployeeDirectory /></ProtectedRoute>} />
            <Route path="/plant-availability" element={<ProtectedRoute><PlantAvailability /></ProtectedRoute>} />
            {/* Default redirect */}
            <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;