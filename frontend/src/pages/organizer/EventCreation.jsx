import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../../api/event';

const EventCreation = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    ticket_price: '',
    seating_type: 'DYNAMIC' // Default to Dynamic
  });

  // Separate state for inputs that generate the final payload
  const [dynamicCapacity, setDynamicCapacity] = useState('');
  const [staticRows, setStaticRows] = useState(10);
  const [staticCols, setStaticCols] = useState(10);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = { ...formData };

    if (formData.seating_type === 'STATIC') {
      // Generate the seating_map object (e.g., { "A1": "AVAILABLE", "A2": "AVAILABLE" })
      const map = {};
      const rowLabels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

      for (let r = 0; r < staticRows; r++) {
        const rowLabel = rowLabels[r] || `R${r + 1}`;
        for (let c = 1; c <= staticCols; c++) {
          const key = `${rowLabel}${c}`;
          map[key] = "AVAILABLE";
        }
      }

      payload.seating_map = map;
      payload.capacity = staticRows * staticCols;
    } else {
      payload.capacity = dynamicCapacity;
    }

    try {
      await createEvent(payload);
      alert("Event Created Successfully!");
      navigate('/organizer/dashboard');
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to create event");
    }
  };

  return (
    <div className="container form-page">
      <form className="auth-card wide" onSubmit={handleSubmit}>
        <h2>Create New Event</h2>
        
        <label>Event Title</label>
        <input name="title" onChange={(e) => setFormData({...formData, title: e.target.value})} required />

        <label>Description</label>
        <textarea name="description" onChange={(e) => setFormData({...formData, description: e.target.value})} required />

        <div className="form-row">
          <div>
            <label>Date</label>
            <input type="date" name="date" onChange={(e) => setFormData({...formData, date: e.target.value})} required />
          </div>
          <div>
            <label>Location</label>
            <input name="location" onChange={(e) => setFormData({...formData, location: e.target.value})} required />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Ticket Price (₹)</label>
            <input type="number" name="ticket_price" onChange={(e) => setFormData({...formData, ticket_price: e.target.value})} required />
          </div>
          <div>
            <label>Seating Type</label>
            <select 
              name="seating_type" 
              value={formData.seating_type} 
              onChange={(e) => setFormData({...formData, seating_type: e.target.value})}
            >
              <option value="DYNAMIC">General Admission (Dynamic)</option>
              <option value="STATIC">Reserved Seating (Static)</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          {formData.seating_type === 'DYNAMIC' ? (
          <div>
            <label>Total Capacity</label>
            <input type="number" value={dynamicCapacity} onChange={(e) => setDynamicCapacity(e.target.value)} required />
          </div>
          ) : (
            <>
              <div>
                <label>Number of Rows (Max 26)</label>
                <input type="number" value={staticRows} onChange={(e) => setStaticRows(e.target.value)} min="1" max="26" required />
              </div>
              <div>
                <label>Seats per Row (Max 20)</label>
                <input type="number" value={staticCols} onChange={(e) => setStaticCols(e.target.value)} min="1" max="20" required />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: '15px' }}>
                <span>Total Capacity: <strong>{staticRows * staticCols}</strong></span>
              </div>
            </>
          )}
        </div>

        <button type="submit" className="btn-primary">Publish Event</button>
      </form>
    </div>
  );
};

export default EventCreation;