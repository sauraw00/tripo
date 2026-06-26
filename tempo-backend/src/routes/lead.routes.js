import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { createLead, listLeads, updateLead } from '../controllers/lead.controller.js';
import { convertLeadToBooking } from '../controllers/booking.controller.js';

const router = Router();

router.post('/', createLead);
router.get('/', authenticateAdmin, listLeads);
router.patch('/:id', authenticateAdmin, updateLead);
router.post('/:id/convert', authenticateAdmin, convertLeadToBooking);

export default router;
