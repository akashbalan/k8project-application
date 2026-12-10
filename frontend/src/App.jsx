import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layout
import Layout from './components/common/Layout';

// Common Pages
import Login from './pages/common/Login';
import Register from './pages/common/Register';
import NotFound from './pages/common/NotFound';

// Attendee Pages
import Home from './pages/attendee/Home';
import EventsList from './pages/attendee/EventsList';
import EventDetails from './pages/attendee/EventDetails';
import MyTickets from './pages/attendee/MyTickets';
import PaymentVerify from './pages/attendee/PaymentVerify';

// Organizer Pages
import Dashboard from './pages/organizer/Dashboard';
import EventCreation from './pages/organizer/EventCreation';

// Protection
import ProtectedRoute from './components/common/ProtectedRoute';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<EventsList />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/payment/verify" element={<PaymentVerify />} />

          {/* Attendee Only Routes */}
          <Route 
            path="/my-tickets" 
            element={
              <ProtectedRoute allowedRoles={['ATTENDEE']}>
                <MyTickets />
              </ProtectedRoute>
            } 
          />

          {/* Organizer Only Routes */}
          <Route 
            path="/organizer/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['ORGANIZER']}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/organizer/create-event" 
            element={
              <ProtectedRoute allowedRoles={['ORGANIZER']}>
                <EventCreation />
              </ProtectedRoute>
            } 
          />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;