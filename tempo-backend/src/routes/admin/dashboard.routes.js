import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.js';
import { getDashboardStats } from '../../controllers/dashboard.controller.js';

const router = Router();

router.get('/dashboard', authenticateAdmin, getDashboardStats);

export default router;
