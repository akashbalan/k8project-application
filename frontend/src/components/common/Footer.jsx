import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        {/* Brand Section */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">🎟️ TicketFlow</Link>
          <p>Your one-stop destination for discovering and hosting incredible events.</p>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/events">All Events</Link></li>
            <li><Link to="/register">Host an Event</Link></li>
            <li><Link to="/login">Login</Link></li>
          </ul>
        </div>

        {/* Support/Policy */}
        <div className="footer-links">
          <h4>Support</h4>
          <ul>
            <li><Link to="/">Help Center</Link></li>
            <li><Link to="/">Terms of Service</Link></li>
            <li><Link to="/">Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Contact/Social */}
        <div className="footer-contact">
          <h4>Connect</h4>
          <p>Email: support@ticketflow.com</p>
          <div className="social-icons">
            <span>Twitter</span> • <span>LinkedIn</span> • <span>Instagram</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} TicketFlow Inc. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;