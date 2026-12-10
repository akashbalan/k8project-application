import React, { useEffect, useState } from 'react';
import { getAllEvents } from '../../api/event';
import EventCard from '../../components/attendee/EventCard';
import Loading from '../../components/common/Loading';

const EventsList = () => {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async (query = '') => {
    setLoading(true);
    try {
      const data = await getAllEvents(query);
      setEvents(data);
    } catch (err) {
      setError('Failed to load events. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(searchTerm);
  };

  // Optional: Live search as you type (debounce recommended for production, but this works for now)
  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
    if (e.target.value === '') fetchEvents(''); // Reset when cleared
  };

  if (loading) return <Loading />;
  if (error) return <div className="error-container">{error}</div>;

  return (
    <div className="container">
      <header className="page-header">
        <h1>Upcoming Events</h1>
        <p>Discover and book your next experience</p>
      </header>

      <div className="search-bar-container" style={{ marginBottom: '20px', textAlign: 'center' }}>
        <form onSubmit={handleSearch} style={{ display: 'inline-flex', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Search events by title or location..." 
            value={searchTerm}
            onChange={handleInputChange}
            style={{ padding: '10px', width: '300px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <button type="submit" className="btn-primary">Search</button>
        </form>
      </div>
      
      <div className="events-grid">
        {events.length > 0 ? (
          events.map(event => (
            <EventCard key={event._id} event={event} />
          ))
        ) : (
          <p>No events found.</p>
        )}
      </div>
    </div>
  );
};

export default EventsList;