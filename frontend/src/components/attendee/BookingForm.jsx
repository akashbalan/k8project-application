import React, { useState } from 'react';

const BookingForm = ({ event, onBookingInitiated }) => {
  const [ticketCount, setTicketCount] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState([]); // For Static Events
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isStatic = event.seating_type === 'STATIC';
  const finalCount = isStatic ? selectedSeats.length : ticketCount;
  const totalAmount = finalCount * event.ticket_price;

  const handleBooking = async () => {
    setIsSubmitting(true);
    try {
      // Pass both count and specific seats (if static)
      await onBookingInitiated(finalCount, isStatic ? selectedSeats : []);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSeat = (seatLabel) => {
    if (selectedSeats.includes(seatLabel)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatLabel));
    } else {
      if (selectedSeats.length >= 10) return alert("Max 10 seats allowed.");
      setSelectedSeats([...selectedSeats, seatLabel]);
    }
  };

  // Helper to group seats by row for rendering the grid
  const renderSeatGrid = () => {
    if (!event.seating_map) return <p>No seating map available.</p>;
    
    const seats = Object.keys(event.seating_map);
    const rows = {};

    seats.forEach(seat => {
      // seat is "A1", "A2", "B1"...
      const rowLabel = seat.charAt(0); // Group by first letter
      if (!rows[rowLabel]) rows[rowLabel] = [];
      rows[rowLabel].push(seat);
    });

    return (
      <div className="seat-grid-container" style={{ maxHeight: '400px', overflowY: 'auto', margin: '15px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {Object.keys(rows).sort().map(rowLabel => (
            <div key={rowLabel} style={{ display: 'flex', justifyContent: 'center', gap: '5px' }}>
              {rows[rowLabel]
                    .sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)))
                    .map(seat => (
                      <button
                        key={seat}
                        onClick={() => toggleSeat(seat)}
                        className={selectedSeats.includes(seat) ? 'btn-primary' : 'btn-outline'}
                        style={{ 
                          width: '35px', height: '35px', padding: '0', fontSize: '10px',
                          backgroundColor: selectedSeats.includes(seat) ? '#007bff' : '#fff'
                        }}
                        title={seat}
                      >
                        {seat}
                      </button>
                    ))}
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
          <small>Screen / Stage</small>
        </div>
      </div>
    );
  };

  return (
    <div className="booking-form-card">
      <h3>Select Tickets</h3>
      
      {isStatic ? (
        renderSeatGrid()
      ) : (
      <div className="ticket-selector">
        <label>Quantity:</label>
        <div className="quantity-controls">
          <button 
            onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
            disabled={ticketCount <= 1}
          >-</button>
          <span>{ticketCount}</span>
          <button 
            onClick={() => setTicketCount(Math.min(10, ticketCount + 1))}
            disabled={ticketCount >= 10}
          >+</button>
        </div>
      </div>
      )}

      <div className="price-summary">
        <div className="price-row">
          <span>Price per ticket:</span>
          <span>₹{event.ticket_price}</span>
        </div>
        <hr />
        <div className="price-row total">
          <span>Total:</span>
          <span>₹{totalAmount}</span>
        </div>
      </div>

      <button 
        className="btn-primary full-width" 
        onClick={handleBooking}
        disabled={isSubmitting || finalCount === 0}
      >
        {isSubmitting ? 'Processing...' : 'Proceed to Payment'}
      </button>
    </div>
  );
};

export default BookingForm;