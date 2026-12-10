import React from 'react';
import { useNavigate } from 'react-router-dom';

const EventCard = ({ event }) => {
  const navigate = useNavigate();

  return (
    <div className="event-card">
      <div className="event-card-content">
        <h3>{event.title}</h3>
        <p className="event-date">
          📅 {new Date(event.date).toLocaleDateString()}
        </p>
        <p className="event-location">📍 {event.location}</p>
        <div className="event-card-footer">
          <span className="price-tag">₹{event.ticket_price}</span>
          <button 
            className="btn-secondary" 
            onClick={() => navigate(`/events/${event._id}`)}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;