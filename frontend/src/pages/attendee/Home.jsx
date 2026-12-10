import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllEvents } from '../../api/event';
import EventCard from '../../components/attendee/EventCard';
import Loading from '../../components/common/Loading';
import { useAuth } from '../../context/AuthContext';

const Home = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const allEvents = await getAllEvents();
        console.log("ALL EVENTS FROM API 👉", allEvents);
        // Just take the first 3 events for the home page preview
        setFeaturedEvents(allEvents.slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch events for home page");
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="home-page">
      {/* 1. HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>
            {isAuthenticated ? `Welcome back, ${user.first_name}!` : "Experience Moments That Matter"}
          </h1>
          <p>Find and book tickets for the best concerts, workshops, and tech events near you.</p>
          <div className="hero-btns">
            <Link to="/events" className="btn-primary-lg">Browse All Events</Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn-outline-lg">Host an Event</Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. FEATURED EVENTS PREVIEW */}
      <section className="container featured-section">
        <div className="section-header">
          <h2>Upcoming Events</h2>
          <Link to="/events" className="view-all-link">View All →</Link>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <div className="events-grid">
            {featuredEvents.length > 0 ? (
              featuredEvents.map(event => (
                <EventCard key={event._id} event={event} />
              ))
            ) : (
              <p>No upcoming events at the moment. Check back soon!</p>
            )}
          </div>
        )}
      </section>

      {/* 3. WHY CHOOSE US / FEATURES */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <span className="icon">⚡</span>
              <h3>Instant Booking</h3>
              <p>Get your tickets confirmed in seconds with secure payments.</p>
            </div>
            <div className="feature-item">
              <span className="icon">📧</span>
              <h3>Email Delivery</h3>
              <p>Receive your tickets directly in your inbox instantly.</p>
            </div>
            <div className="feature-item">
              <span className="icon">🛡️</span>
              <h3>Secure Platform</h3>
              <p>Your data and transactions are protected with industry standards.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;