import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};
const NEXT_LABEL = {
  'checked-in': 'Mark checked in',
  'in-consultation': 'Start consultation',
  completed: 'Complete appointment',
};

export default function DoctorPanel() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [availabilityUpdating, setAvailabilityUpdating] = useState(false);

  function handleUnauthorized(requestError) {
    if (requestError.response?.status !== 401) return false;
    logout();
    navigate('/login', { replace: true });
    return true;
  }

  async function loadDoctorTools(signal) {
    setLoading(true);
    setError('');
    const config = { signal, headers: { Authorization: `Bearer ${token}` } };
    try {
      const [appointmentResponse, doctorResponse] = await Promise.all([
        api.get('/appointments/my', config),
        api.get('/doctors', config),
      ]);
      const ownDoctor = (doctorResponse.data.doctors || []).find((item) => String(item.user) === user.id);
      if (!ownDoctor) {
        setError('Doctor profile not found. Please contact the clinic administrator.');
        return;
      }
      setDoctor(ownDoctor);
      setAppointments(appointmentResponse.data.appointments || []);
    } catch (requestError) {
      if (requestError.code === 'ERR_CANCELED') return;
      if (!handleUnauthorized(requestError)) {
        setError(requestError.response?.data?.message || 'Unable to load doctor tools. Please try again.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadDoctorTools(controller.signal);
    return () => controller.abort();
  }, [token, user.id]);

  async function updateStatus(appointment) {
    const appointmentId = appointment._id || appointment.id;
    const status = NEXT_STATUS[appointment.status];
    if (!status) return;
    setUpdatingId(appointmentId);
    setActionError('');
    try {
      const { data } = await api.patch(`/appointments/${appointmentId}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments((current) => current.map((item) => (
        (item._id || item.id) === appointmentId
          ? { ...item, status: data.appointment?.status || status }
          : item
      )));
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) {
        setActionError(requestError.response?.data?.message || 'Could not update appointment status. Please try again.');
      }
    } finally {
      setUpdatingId('');
    }
  }

  async function toggleAvailability() {
    if (!doctor) return;
    setAvailabilityUpdating(true);
    setActionError('');
    try {
      const { data } = await api.patch(`/doctors/${doctor._id}`, { available: !doctor.available }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDoctor((current) => ({ ...current, available: data.doctor.available }));
    } catch (requestError) {
      if (!handleUnauthorized(requestError)) {
        setActionError(requestError.response?.data?.message || 'Could not update availability. Please try again.');
      }
    } finally {
      setAvailabilityUpdating(false);
    }
  }

  return (
    <section className="appointments-page doctor-panel">
      <div className="doctor-panel-heading">
        <div>
          <p className="eyebrow">Doctor workspace</p>
          <h1>Welcome, {user.name}</h1>
          <p>{doctor?.specialty || 'Manage appointments and availability.'}</p>
        </div>
        {doctor && (
          <button className={`availability-toggle${doctor.available ? ' is-available' : ''}`} type="button" onClick={toggleAvailability} disabled={availabilityUpdating || loading}>
            {availabilityUpdating ? 'Updating…' : doctor.available ? 'Available · Set unavailable' : 'Unavailable · Set available'}
          </button>
        )}
      </div>

      {loading && <div className="page-state" role="status">Loading doctor tools…</div>}
      {!loading && error && <div className="page-state page-state-error" role="alert"><p>{error}</p><button className="secondary-button" type="button" onClick={() => loadDoctorTools()}>Try again</button></div>}
      {actionError && <p className="inline-error" role="alert">{actionError}</p>}
      {!loading && !error && appointments.length === 0 && (
        <div className="page-state"><h2>No appointments yet</h2><p>Appointments assigned to you will appear here.</p></div>
      )}
      {!loading && !error && appointments.length > 0 && (
        <div className="appointment-list">
          {appointments.map((appointment) => {
            const id = appointment._id || appointment.id;
            const next = NEXT_STATUS[appointment.status];
            return (
              <AppointmentCard
                key={id}
                appointment={appointment}
                actions={next && (
                  <button className="primary-button appointment-status-button" type="button" onClick={() => updateStatus(appointment)} disabled={updatingId === id}>
                    {updatingId === id ? 'Updating…' : NEXT_LABEL[next]}
                  </button>
                )}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
