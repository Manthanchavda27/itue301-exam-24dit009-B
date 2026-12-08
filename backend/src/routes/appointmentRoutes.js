import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRole from '../middleware/authorizeRole.js';
import validateAppointment from '../middleware/validateAppointment.js';
import { bookAppointment, listMyAppointments, cancelAppointment, updateAppointmentStatus } from '../controllers/appointmentController.js';

const router = Router();
router.use(authenticate);
router.post('/', authorizeRole('patient'), validateAppointment, asyncHandler(bookAppointment));
router.get('/my', asyncHandler(listMyAppointments));
router.patch('/:id/cancel', authorizeRole('patient'), asyncHandler(cancelAppointment));
router.patch('/:id/status', authorizeRole('doctor'), asyncHandler(updateAppointmentStatus));
export default router;
