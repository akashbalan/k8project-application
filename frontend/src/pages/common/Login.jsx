import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { loginUser } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If a user was redirected here from a protected page, we send them back there after login
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await loginUser(credentials);
      login(data.user, data.token); // Save to Context + LocalStorage
      
      // Redirect based on role
      if (data.user.role === 'ORGANIZER') {
        navigate('/organizer/dashboard');
      } else {
        navigate(from);
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Invalid email or password');
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Login</h2>
        {error && <p className="error-msg">{error}</p>}
        
        <input 
          type="email" 
          placeholder="Email" 
          onChange={(e) => setCredentials({...credentials, email: e.target.value})} 
          required 
        />
        <input 
          type="password" 
          placeholder="Password" 
          onChange={(e) => setCredentials({...credentials, password: e.target.value})} 
          required 
        />

        <button type="submit" className="btn-primary">Login</button>
        <p>New user? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  );
};

export default Login;