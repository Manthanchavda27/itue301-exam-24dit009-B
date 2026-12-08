const allowedSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function validateAppointment(request, response, next) {
  const { doctorId, date, slot, mode } = request.body;
  const parsedDate = typeof date === 'string' ? new Date(`${date}T00:00:00.000Z`) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;

  if (!doctorId || !validDate || !allowedSlots.includes(slot) || !['in-person', 'video'].includes(mode)) {
    return response.status(400).json({ message: 'Provide a valid doctorId, date (YYYY-MM-DD), slot, and mode' });
  }
  next();
}
