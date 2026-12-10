import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventById } from '../../api/event';
import { createBooking, getEventBookings } from '../../api/booking';
import { createOrder } from '../../api/payment';
import client from '../../api/client';
import BookingForm from '../../components/attendee/BookingForm';
import Loading from '../../components/common/Loading';
import { useAuth } from '../../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [viewingBookings, setViewingBookings] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await getEventById(id);
        setEvent(data);
      } catch (err) {
        console.error("Failed to fetch event", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleBookingInitiated = async (ticketCount, seats = []) => {
    if (!isAuthenticated) {
      return navigate('/login', { state: { from: `/events/${id}` } });
    }

    try {
      // 1. Create the Booking (Pending State)
      const bookingPayload = {
        event_id: id,
        seats: seats
      };
      // Only send ticket_count for Dynamic events (empty seats)
      if (seats.length === 0) {
        bookingPayload.ticket_count = ticketCount;
      }
      const bookingRes = await createBooking(bookingPayload);
      
      const bookingId = bookingRes.booking._id;

      // 2. Initiate Payment (Create Cashfree Order)
      // Note: Payment service requires phone, but it's not in our User model yet.
      const customerPhone = user?.phone || window.prompt("Please enter your phone number for payment:", "9999999999");
      
      const orderRes = await createOrder({
        booking_id: bookingId,
        customer_phone: customerPhone
      });
      
      // 3. Handle Cashfree Checkout
      const cashfree = new window.Cashfree({
        mode: "sandbox" // Change to "production" for live payments
      });

      cashfree.checkout({
        paymentSessionId: orderRes.payment_session_id,
        // returnUrl: `http://localhost:8080/api/v1/payments/cashfree-return?order_id=${orderRes.order_id}`
        returnUrl: `${client.defaults.baseURL}/payments/cashfree-return?order_id=${orderRes.order_id}`
      });
      
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.details?.message || err.response?.data?.msg || "Failed to process booking request";
      alert(errorMsg);
    }
  };

  const handleFetchBookings = async () => {
    try {
      const data = await getEventBookings(id);
      setBookings(data);
      setViewingBookings(true);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      
      let msg = "Failed to fetch bookings.";
      if (err.response && err.response.data) {
        // Handle case where backend sends an object with msg or error field
        msg = err.response.data.msg || err.response.data.error || JSON.stringify(err.response.data);
      } else if (err.message) {
        msg = err.message;
      }
      alert(`Error: ${msg}`);
    }
  };

  if (loading) return <Loading />;
  if (!event) return <div>Event not found.</div>;

  // Check if the logged-in user is the organizer of this event
  const isOrganizer = isAuthenticated && user && (user.id === event.organizer_id || user._id === event.organizer_id);

  return (
    <div className="container event-details-page">
      <div className="details-grid">
        <div className="event-info">
          <h1>{event.title}</h1>
          <div className="meta-tags">
            <span>📅 {new Date(event.date).toLocaleDateString()}</span>
            <span>📍 {event.location}</span>
          </div>
          <p className="description">{event.description}</p>
        </div>

        <div className="booking-sidebar">
          {isOrganizer ? (
            <div className="organizer-panel" style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', backgroundColor: '#f8f9fa' }}>
              <h3 style={{ marginTop: 0, marginBottom: '15px' }}>Event Dashboard</h3>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#666' }}>Total Capacity:</span>
                  <strong>{event.capacity}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#666' }}>Seating Type:</span>
                  <strong>{event.seating_type}</strong>
                </div>
              </div>

              <div style={{ padding: '10px', backgroundColor: '#e3f2fd', color: '#0c5460', borderRadius: '4px', fontSize: '14px', marginBottom: '15px' }}>
                ℹ️ You are the organizer of this event.
              </div>

              <button className="btn-primary" style={{ width: '100%' }} onClick={handleFetchBookings}>
                View Booked Tickets
              </button>

              {viewingBookings && (
                <div className="bookings-list" style={{ marginTop: '15px', borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                  <h4 style={{ fontSize: '16px', marginBottom: '10px' }}>Bookings ({bookings.length})</h4>
                  {bookings.length === 0 ? (
                    <p style={{ fontSize: '14px', color: '#666' }}>No tickets booked yet.</p>
                  ) : (
                    <ul style={{ listStyle: 'none', padding: 0, maxHeight: '300px', overflowY: 'auto' }}>
                      {bookings.map((b) => (
                        <li key={b._id} style={{ padding: '8px', borderBottom: '1px solid #eee', fontSize: '13px' }}>
                          <div style={{ fontWeight: 'bold' }}>User ID: {b.user_id}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>Status: <span style={{ color: b.status === 'CONFIRMED' ? 'green' : 'orange' }}>{b.status}</span></span>
                            <span>Qty: {b.seats && b.seats.length > 0 ? b.seats.length : b.ticket_count}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : (
            <BookingForm 
              event={event} //passing event details to booking form
              onBookingInitiated={handleBookingInitiated} 
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;

//have to update this 