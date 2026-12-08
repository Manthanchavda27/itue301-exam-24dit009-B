import 'dotenv/config';
import app from './app.js';
import connectToDatabase from './config/db.js';
import './listeners/appointmentBookedListener.js';

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(port, () => {
      console.log(`MediSlot API listening on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start MediSlot API:', error.message);
    process.exitCode = 1;
  }
}

startServer();
