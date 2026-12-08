import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  specialty: { type: String, required: true, trim: true },
  consultationFee: { type: Number, required: true, min: 0 },
  available: { type: Boolean, default: true, index: true },
}, { timestamps: true });

export default mongoose.model('Doctor', doctorSchema);
