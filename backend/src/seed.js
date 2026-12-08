import 'dotenv/config';
import bcrypt from 'bcrypt';
import connectToDatabase from './config/db.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js';

const seedDoctors = [
  { name: 'Aarav Patel', email: 'aarav.patel@medislot.test', specialty: 'Cardiology', consultationFee: 800, available: true },
  { name: 'Diya Shah', email: 'diya.shah@medislot.test', specialty: 'Dermatology', consultationFee: 600, available: false },
  { name: 'Kabir Mehta', email: 'kabir.mehta@medislot.test', specialty: 'General Medicine', consultationFee: 500, available: true },
];

async function seed() {
  if (!process.env.SEED_DOCTOR_PASSWORD) throw new Error('Set SEED_DOCTOR_PASSWORD in backend/.env before seeding');
  await connectToDatabase();
  const hashedPassword = await bcrypt.hash(process.env.SEED_DOCTOR_PASSWORD, 10);

  for (const details of seedDoctors) {
    const user = await User.findOneAndUpdate(
      { email: details.email },
      { $set: { name: details.name, password: hashedPassword, role: 'doctor' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
    await Doctor.findOneAndUpdate(
      { user: user.id },
      { $set: { name: details.name, specialty: details.specialty, consultationFee: details.consultationFee, available: details.available } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }
  console.log(`Seeded ${seedDoctors.length} doctors`);
  process.exit(0);
}

seed().catch((error) => {
  console.error('Doctor seeding failed:', error.message);
  process.exit(1);
});
