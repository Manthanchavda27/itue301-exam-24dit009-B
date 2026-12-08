import { useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

function getLocalDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

export default function BookAppointment() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [booking, setBooking] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [form, setForm] = useState({ doctorId: '', date: '', slot: '', mode: 'in-person' });

  async function loadDoctors(signal) {
    setLoadingDoctors(true);
    setLoadError('');
    try {
      const { data } = await api.get('/doctors', { signal });
      setDoctors(data.doctors || []);
    } catch (requestError) {
      if (requestError.code !== 'ERR_CANCELED') {
        setLoadError(requestError.response?.data?.message || 'Could not load doctors. Please try again.');
      }
    } finally {
      if (!signal?.aborted) setLoadingDoctors(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadDoctors(controller.signal);
    return () => controller.abort();
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === form.doctorId);
  const fee = selectedDoctor
    ? (form.mode === 'video' ? Math.round(selectedDoctor.consultationFee * 0.8) : selectedDoctor.consultationFee)
    : null;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError('');
    setConfirmation('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setConfirmation('');

    if (!selectedDoctor?.available) {
      setError('Choose an available doctor to continue.');
      return;
    }

    setBooking(true);
    try {
      const { data } = await api.post('/appointments', {
        doctorId: form.doctorId,
        date: form.date,
        slot: form.slot,
        mode: form.mode,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appointmentNumber = data.appointment?._id || data.appointment?.id;
      setConfirmation(appointmentNumber
        ? `Appointment booked successfully. Your appointment number is ${appointmentNumber}.`
        : 'Appointment booked successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not book this appointment. Please try again.');
    } finally {
      setBooking(false);
    }
  }

  return (
    <section className="booking-page">
      <div className="booking-heading">
        <div>
          <p className="eyebrow">Patient services</p>
          <h1>Book an appointment</h1>
          <p>Choose a doctor and a time that works for you.</p>
        </div>
      </div>

      <div className="booking-layout">
        <section className="doctor-directory" aria-labelledby="doctor-list-heading">
          <div className="booking-section-heading">
            <div>
              <p className="eyebrow">Our care team</p>
              <h2 id="doctor-list-heading">Doctors</h2>
            </div>
            {!loadingDoctors && !loadError && <span className="doctor-count">{doctors.filter((doctor) => doctor.available).length} available</span>}
          </div>

          {loadingDoctors && <p className="booking-message">Loading doctors…</p>}
          {loadError && (
            <div className="booking-alert booking-alert-error" role="alert">
              <span>{loadError}</span>
              <button type="button" className="text-button" onClick={() => loadDoctors()}>Try again</button>
            </div>
          )}
          {!loadingDoctors && !loadError && doctors.length === 0 && <p className="booking-message">No doctors are listed yet.</p>}

          {!loadingDoctors && !loadError && doctors.length > 0 && (
            <div className="doctor-list">
              {doctors.map((doctor) => (
                <article className={`doctor-card${doctor.available ? '' : ' doctor-card-unavailable'}`} key={doctor._id}>
                  <div className="doctor-avatar" aria-hidden="true">{doctor.name?.charAt(0) || 'D'}</div>
                  <div className="doctor-info">
                    <h3>{doctor.name}</h3>
                    <p>{doctor.specialty}</p>
                    <span className={doctor.available ? 'availability available' : 'availability unavailable'}>
                      {doctor.available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="doctor-fee">
                    <span>Consultation</span>
                    <strong>₹{doctor.consultationFee}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="booking-form-card" aria-labelledby="booking-form-heading">
          <p className="eyebrow">New appointment</p>
          <h2 id="booking-form-heading">Appointment details</h2>
          <p className="booking-form-hint">Select an available doctor and your preferred visit time.</p>

          <form onSubmit={handleSubmit} className="booking-form">
            <label htmlFor="doctorId">Doctor</label>
            <select id="doctorId" name="doctorId" value={form.doctorId} onChange={updateField} required disabled={loadingDoctors || Boolean(loadError)}>
              <option value="">Select a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id} disabled={!doctor.available}>
                  {doctor.name} — {doctor.specialty}{doctor.available ? '' : ' (Unavailable)'}
                </option>
              ))}
            </select>

            <label htmlFor="date">Appointment date</label>
            <input id="date" name="date" type="date" min={getLocalDate()} value={form.date} onChange={updateField} required />

            <label htmlFor="slot">Time slot</label>
            <select id="slot" name="slot" value={form.slot} onChange={updateField} required>
              <option value="">Choose a time</option>
              {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>

            <label htmlFor="mode">Visit type</label>
            <select id="mode" name="mode" value={form.mode} onChange={updateField} required>
              <option value="in-person">In-person</option>
              <option value="video">Video consultation</option>
            </select>

            <div className="booking-fee" aria-live="polite">
              <span>Consultation fee</span>
              <strong>{fee === null ? 'Select a doctor' : `₹${fee}`}</strong>
            </div>

            {error && <p className="booking-alert booking-alert-error" role="alert">{error}</p>}
            {confirmation && <p className="booking-alert booking-alert-success" role="status">{confirmation}</p>}
            <button className="primary-button" type="submit" disabled={booking || loadingDoctors || Boolean(loadError) || !doctors.some((doctor) => doctor.available)}>
              {booking ? 'Booking appointment…' : 'Confirm appointment'}
            </button>
          </form>
        </section>
      </div>
    </section>
  );
}
