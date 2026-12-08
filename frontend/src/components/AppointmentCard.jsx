function formatDate(dateValue) {
  if (!dateValue) return '—';
  const [year, month, day] = String(dateValue).slice(0, 10).split('-');
  if (!year || !month || !day) return dateValue;
  return `${day}/${month}/${year}`;
}

const STATUS_LABELS = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function AppointmentCard({ appointment, actions }) {
  const doctorName = appointment.doctor?.name || 'Doctor';
  const status = appointment.status || 'booked';

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <span className="appointment-number-label">Appointment number</span>
          <strong className="appointment-number">{appointment._id || appointment.id}</strong>
        </div>
        <span className={`status-badge status-${status}`}>{STATUS_LABELS[status] || status}</span>
      </div>
      <div className="appointment-details-grid">
        <div><span>Doctor</span><strong>{doctorName}</strong></div>
        <div><span>Date</span><strong>{formatDate(appointment.date)}</strong></div>
        <div><span>Time</span><strong>{appointment.slot}</strong></div>
        <div><span>Visit type</span><strong>{appointment.mode === 'video' ? <span className="video-badge">VIDEO</span> : 'In-person'}</strong></div>
        <div><span>Fee</span><strong>₹{appointment.fee}</strong></div>
        {appointment.patient?.name && <div><span>Patient</span><strong>{appointment.patient.name}</strong></div>}
      </div>
      {actions && <div className="appointment-actions">{actions}</div>}
    </article>
  );
}
