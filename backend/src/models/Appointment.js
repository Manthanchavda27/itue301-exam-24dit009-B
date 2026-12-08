import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  slot: { type: String, required: true, enum: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'] },
  mode: { type: String, required: true, enum: ['in-person', 'video'] },
  fee: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'], default: 'booked', required: true, index: true },
  activeSlotKey: { type: String, unique: true, sparse: true },
}, { timestamps: true });

appointmentSchema.index({ patient: 1, createdAt: -1 });
appointmentSchema.index({ doctor: 1, date: 1, slot: 1 });

export default mongoose.model('Appointment', appointmentSchema);
