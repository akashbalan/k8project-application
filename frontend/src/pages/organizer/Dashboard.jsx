import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrganizerEvents, deleteEvent } from '../../api/event';
import Loading from '../../components/common/Loading';

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const data = await getOrganizerEvents();
      setEvents(data);
    } catch (err) {
      console.error("Error fetching events", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(id);
        setEvents(events.filter(e => e._id !== id));
      } catch (err) {
        alert("Failed to delete event");
      }
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container dashboard">
      <div className="dashboard-header">
        <h1>Organizer Dashboard</h1>
        <button className="btn-primary" onClick={() => navigate('/organizer/create-event')}>
          + Create New Event
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{events.length}</h3>
          <p>Total Events</p>
        </div>
        {/* You can add more stats like Total Revenue or Tickets Sold here */}
      </div>

      <table className="event-table">
        <thead>
          <tr>
            <th>Event Title</th>
            <th>Date</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {events.map(event => (
            <tr key={event._id}>
              <td>{event.title}</td>
              <td>{new Date(event.date).toLocaleDateString()}</td>
              <td>₹{event.ticket_price}</td>
              <td>
                <button className="btn-outline" onClick={() => navigate(`/events/${event._id}`)}>View</button>
                <button className="btn-danger" onClick={() => handleDelete(event._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Dashboard;