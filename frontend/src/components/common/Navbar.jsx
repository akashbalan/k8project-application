import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">🎟️ TicketFlow</Link>
        
        <div className="nav-links">
          <Link to="/events">Events</Link>
          
          {isAuthenticated ? (
            <>
              {/* Show different links based on Role */}
              {user.role === 'ORGANIZER' ? (
                <Link to="/organizer/dashboard">Dashboard</Link>
              ) : (
                <Link to="/my-tickets">My Tickets</Link>
              )}
              
              <div className="user-menu">
                <span>Hi, {user.first_name}</span>
                <button onClick={handleLogout} className="btn-logout">Logout</button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn-nav-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;