//used in app.jsx to protect routes based on auth and roles

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loading from './Loading';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loading />; // Shows a spinner while checking auth status
  }

  if (!isAuthenticated) {
    // Redirect to login but save the location they were trying to go to
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If user is logged in but doesn't have the right role (e.g., Attendee trying to see Dashboard)
    return <Navigate to="/not-found" replace />;
  }

  return children;
};

export default ProtectedRoute;

/**
 * ProtectedRoute
 * ----------------
 * This component is used to protect routes based on:
 * 1. Authentication (is the user logged in?)
 * 2. Authorization (does the user have the required role?)
 *
 * How it works:
 * - It wraps a route's component using `children`
 * - It reads auth state from AuthContext using `useAuth()`
 * - It checks the current route using `useLocation()`
 *
 * Flow:
 * 1. If auth state is still loading → show a loading spinner
 * 2. If user is NOT authenticated →
 *    - redirect to /login
 *    - save the current route in navigation state (`from`)
 *    - use `replace` to prevent back-button redirect loops
 * 3. If `allowedRoles` is provided and user's role is not allowed →
 *    - redirect to /not-found (or an unauthorized page)
 * 4. If all checks pass →
 *    - render the wrapped route (`children`)
 *
 * Example usage:
 *
 * <ProtectedRoute allowedRoles={['ORGANIZER']}>
 *   <Dashboard />
 * </ProtectedRoute>
 *
 * This ensures clean, reusable, and centralized route protection.
 */
