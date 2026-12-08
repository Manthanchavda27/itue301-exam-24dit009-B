import Doctor from '../models/Doctor.js';
import cache from '../config/cache.js';

const DOCTORS_CACHE_KEY = 'doctors:list';

export async function listDoctors(_request, response) {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors) {
    response.set('X-Cache', 'HIT');
    return response.json({ doctors: cachedDoctors });
  }
  const doctors = await Doctor.find().select('name specialty consultationFee available user').sort({ name: 1 }).lean();
  cache.set(DOCTORS_CACHE_KEY, doctors);
  response.set('X-Cache', 'MISS');
  response.json({ doctors });
}

export async function toggleAvailability(request, response) {
  const doctor = await Doctor.findOne({ _id: request.params.id, user: request.user.id });
  if (!doctor) return response.status(404).json({ message: 'Doctor profile not found' });
  if (typeof request.body.available !== 'boolean') {
    return response.status(400).json({ message: 'available must be a boolean' });
  }
  doctor.available = request.body.available;
  await doctor.save();
  cache.del(DOCTORS_CACHE_KEY);
  response.json({ doctor: { id: doctor.id, name: doctor.name, specialty: doctor.specialty, consultationFee: doctor.consultationFee, available: doctor.available } });
}
