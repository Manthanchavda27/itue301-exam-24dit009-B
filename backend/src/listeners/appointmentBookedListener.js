import eventEmitter from '../events/eventEmitter.js';

eventEmitter.on('appointment-booked', (appointment) => {
  setTimeout(() => {
    console.log(`SMS reminder simulated for appointment ${appointment._id}`);
  }, 2000);
});
