import { Router } from 'express';
import asyncHandler from '../middleware/asyncHandler.js';
import authenticate from '../middleware/authenticate.js';
import authorizeRole from '../middleware/authorizeRole.js';
import { listDoctors, toggleAvailability } from '../controllers/doctorController.js';

const router = Router();
router.get('/', asyncHandler(listDoctors));
router.patch('/:id', authenticate, authorizeRole('doctor'), asyncHandler(toggleAvailability));
export default router;
