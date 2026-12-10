import React from 'react';

const TicketCard = ({ booking }) => {
  const { event_id, status, ticket_count, createdAt } = booking;

  return (
    <div className={`ticket-card ${status.toLowerCase()}`}>
      <div className="ticket-header">
        <span className="event-name">{event_id.title}</span>
        <span className="status-badge">{status}</span>
      </div>
      <div className="ticket-body">
        <div className="ticket-info">
          <label>Date</label>
          <p>{new Date(event_id.date).toLocaleDateString()}</p>
        </div>
        <div className="ticket-info">
          <label>Location</label>
          <p>{event_id.location}</p>
        </div>
        <div className="ticket-info">
          <label>Tickets</label>
          <p>{ticket_count} person(s)</p>
        </div>
      </div>
      <div className="ticket-footer">
        <small>Booked on: {new Date(createdAt).toLocaleDateString()}</small>
        <div className="qr-placeholder">🎟️</div>
      </div>
    </div>
  );
};

export default TicketCard;