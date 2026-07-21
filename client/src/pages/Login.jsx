import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css'; // Add this line!
const Login = () => {
  const [empno, setEmpno] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Call the login function from AuthContext
    const result = await login(empno, password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-container">
      <h2>IOCL Bongaigaon Refinery Tracker</h2>
      <form onSubmit={handleSubmit}>
        {error && <div className="error-message">{error}</div>}
        
        <div className="form-group">
          <label>Employee Number</label>
          <input 
            type="text" 
            value={empno} 
            onChange={(e) => setEmpno(e.target.value)} 
            required 
            placeholder="Enter EMPNO"
          />
        </div>
        
        <div className="form-group">
          <label>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            placeholder="Enter Password"
          />
        </div>
        
        <button type="submit">Secure Login</button>
      </form>
    </div>
  );
};

export default Login;