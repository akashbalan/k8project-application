import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="not-found-container">
      <h1>404</h1>
      <h2>Oops! Page Not Found</h2>
      <p>The page you are looking for might have been moved or doesn't exist.</p>
      <Link to="/" className="btn-primary">Go Back Home</Link>
    </div>
  );
};

export default NotFound;