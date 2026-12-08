import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import eventEmitter from '../events/eventEmitter.js';

export async function bookAppointment(request, response) {
  const doctor = await Doctor.findById(request.body.doctorId);
  if (!doctor) return response.status(404).json({ message: 'Doctor not found' });
  if (!doctor.available) return response.status(409).json({ message: 'Doctor is unavailable' });

  const fee = request.body.mode === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const activeSlotKey = `${doctor.id}:${request.body.date}:${request.body.slot}`;
  let appointment;
  try {
    appointment = await Appointment.create({
      patient: request.user.id,
      doctor: doctor.id,
      date: request.body.date,
      slot: request.body.slot,
      mode: request.body.mode,
      fee,
      status: 'booked',
      activeSlotKey,
    });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ message: 'This doctor and slot are already booked' });
    throw error;
  }

  const populated = await appointment.populate('doctor', 'name specialty consultationFee');
  eventEmitter.emit('appointment-booked', { _id: appointment.id, patient: request.user.id, doctor: doctor.id, date: appointment.date, slot: appointment.slot });
  response.status(201).json({ appointment: populated });
}

export async function listMyAppointments(request, response) {
  let appointments;
  if (request.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: request.user.id }).select('_id');
    appointments = doctor
      ? await Appointment.find({ doctor: doctor.id })
        .populate('doctor', 'name specialty consultationFee')
        .populate('patient', 'name')
        .sort({ date: 1, slot: 1 })
      : [];
  } else {
    appointments = await Appointment.find({ patient: request.user.id })
      .populate('doctor', 'name specialty consultationFee')
      .populate('patient', 'name')
      .sort({ date: 1, slot: 1 });
  }
  response.json({ appointments });
}

export async function cancelAppointment(request, response) {
  const appointment = await Appointment.findById(request.params.id);
  if (!appointment) return response.status(404).json({ message: 'Appointment not found' });
  if (String(appointment.patient) !== request.user.id) return response.status(403).json({ message: 'Only the appointment owner can cancel it' });
  if (appointment.status !== 'booked') return response.status(409).json({ message: 'Only booked appointments can be cancelled' });
  appointment.status = 'cancelled';
  appointment.activeSlotKey = undefined;
  await appointment.save();
  response.json({ appointment });
}

const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };

export async function updateAppointmentStatus(request, response) {
  const appointment = await Appointment.findById(request.params.id);
  if (!appointment) return response.status(404).json({ message: 'Appointment not found' });
  const doctor = await Doctor.findOne({ user: request.user.id });
  if (!doctor || String(appointment.doctor) !== doctor.id) return response.status(403).json({ message: 'Only the assigned doctor can update status' });
  if (request.body.status !== nextStatus[appointment.status]) {
    return response.status(409).json({ message: `Invalid status transition from ${appointment.status}` });
  }
  appointment.status = request.body.status;
  if (appointment.status === 'completed') appointment.activeSlotKey = undefined;
  await appointment.save();
  response.json({ appointment });
}
