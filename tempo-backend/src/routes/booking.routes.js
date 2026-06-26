import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { listBookings, updateBooking } from '../controllers/booking.controller.js';

const router = Router();

router.get('/', authenticateAdmin, listBookings);
router.patch('/:id', authenticateAdmin, updateBooking);

export default router;
