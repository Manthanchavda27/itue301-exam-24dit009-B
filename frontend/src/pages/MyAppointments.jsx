import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard.jsx';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const LOAD_ERROR = 'Unable to load your appointments. Please try again.';

export default function MyAppointments() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');

  async function loadAppointments(signal) {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/appointments/my', {
        signal,
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments(data.appointments || []);
    } catch (requestError) {
      if (requestError.code === 'ERR_CANCELED') return;
      if (requestError.response?.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setError(LOAD_ERROR);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    loadAppointments(controller.signal);
    return () => controller.abort();
  }, [token]);

  const filteredAppointments = useMemo(() => appointments.filter((appointment) => (
    (statusFilter === 'all' || appointment.status === statusFilter)
    && (modeFilter === 'all' || appointment.mode === modeFilter)
  )), [appointments, statusFilter, modeFilter]);

  async function cancelAppointment(appointmentId) {
    setCancellingId(appointmentId);
    setActionError('');
    try {
      const { data } = await api.patch(`/appointments/${appointmentId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments((current) => current.map((appointment) => (
        (appointment._id || appointment.id) === appointmentId
          ? { ...appointment, status: data.appointment?.status || 'cancelled' }
          : appointment
      )));
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setActionError(requestError.response?.data?.message || 'Could not cancel this appointment. Please try again.');
    } finally {
      setCancellingId('');
    }
  }

  return (
    <section className="appointments-page">
      <div className="appointments-heading">
        <div>
          <p className="eyebrow">Patient services</p>
          <h1>My appointments</h1>
          <p>View and manage your clinic visits.</p>
        </div>
      </div>

      {!loading && !error && appointments.length > 0 && (
        <div className="appointment-filters" aria-label="Filter appointments">
          <label>Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="booked">Booked</option>
              <option value="checked-in">Checked in</option>
              <option value="in-consultation">In consultation</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <label>Visit type
            <select value={modeFilter} onChange={(event) => setModeFilter(event.target.value)}>
              <option value="all">All visit types</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
          <span className="filter-count">{filteredAppointments.length} shown</span>
        </div>
      )}

      {loading && <div className="page-state" role="status">Loading your appointments…</div>}
      {error && <div className="page-state page-state-error" role="alert"><p>{error}</p><button className="secondary-button" type="button" onClick={() => loadAppointments()}>Try again</button></div>}
      {!loading && !error && appointments.length === 0 && (
        <div className="page-state"><h2>No appointments yet</h2><p>Your booked appointments will appear here.</p></div>
      )}
      {!loading && !error && appointments.length > 0 && filteredAppointments.length === 0 && (
        <div className="page-state"><p>No appointments match these filters.</p></div>
      )}
      {actionError && <p className="inline-error" role="alert">{actionError}</p>}
      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointment-list">
          {filteredAppointments.map((appointment) => {
            const id = appointment._id || appointment.id;
            return (
              <AppointmentCard
                key={id}
                appointment={appointment}
                actions={appointment.status === 'booked' && (
                  <button className="cancel-button" type="button" onClick={() => cancelAppointment(id)} disabled={cancellingId === id}>
                    {cancellingId === id ? 'Cancelling…' : 'Cancel appointment'}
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
