import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };
    if (user?.isAdmin) fetchStats();
  }, [user]);

  // Safely extract the data with fallback empty arrays to prevent mapping crashes
  const { 
    shiftAllocation = [], 
    lateMinutesData = [], 
    overtimeData = [], 
    trendData = [] 
  } = stats || {};

  // Color palette for the Pie/Donut charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Welcome to IOCL Command Center, {user?.name}</h2>
      <p style={{ color: '#666', marginBottom: '2rem' }}>Here is your real-time plant overview.</p>

      {user?.isAdmin ? (
        loading ? <p>Loading analytics...</p> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              
              {/* Chart 1: Today's Shifts */}
              <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Today's Shift Allocation</h3>
                {shiftAllocation.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={shiftAllocation} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                        {shiftAllocation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>No shifts assigned for today.</p>
                )}
              </div>

              {/* Chart 2: Department Late Minutes */}
              <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Dept-wise Late Minutes (This Month)</h3>
                {lateMinutesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={lateMinutesData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="department" type="category" width={80} />
                      <Tooltip />
                      <Bar dataKey="minutes" fill="#ff7300" name="Total Late Minutes" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>No late entries recorded this month.</p>
                )}
              </div>

            </div>

            {/* ROW 2 OF CHARTS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
              
              {/* Chart 3: 7-Day Attendance Trend */}
              <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>7-Day Attendance Trend</h3>
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="present" stroke="#28a745" strokeWidth={3} activeDot={{ r: 8 }} name="Present" />
                      <Line type="monotone" dataKey="absent" stroke="#dc3545" strokeWidth={3} name="Absent" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>No trend data available.</p>
                )}
              </div>

              {/* Chart 4: Overtime by Department (Donut Chart) */}
              <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>Monthly Overtime by Dept (Hours)</h3>
                {overtimeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={overtimeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} label>
                        {overtimeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p style={{ textAlign: 'center', color: '#999', marginTop: '50px' }}>No overtime recorded this month.</p>
                )}
              </div>

            </div>
          </>
        )
      ) : (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px' }}>
          <h3>My Overview</h3>
          <p>Welcome to your employee portal. Use the sidebar to check your roster, attendance, and request leaves.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;