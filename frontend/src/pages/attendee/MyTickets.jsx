import React, { useEffect, useState } from 'react';
import { getMyBookings } from '../../api/booking';
import TicketCard from '../../components/attendee/TicketCard';
import Loading from '../../components/common/Loading';

const MyTickets = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const data = await getMyBookings();
        setBookings(data);
      } catch (err) {
        console.error("Failed to fetch tickets");
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="container my-tickets">
      <h1>My Bookings</h1>
      <div className="tickets-grid">
        {bookings.length > 0 ? (
          bookings.map(booking => (
            <TicketCard key={booking._id} booking={booking} />
          ))
        ) : (
          <div className="empty-state">
            <p>You haven't booked any events yet.</p>
            <button className="btn-primary" onClick={() => window.location.href='/events'}>
              Explore Events
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTickets;