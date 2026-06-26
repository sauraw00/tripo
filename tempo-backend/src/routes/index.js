import { Router } from 'express';
import adminAuthRoutes from './admin/auth.routes.js';
import adminDashboardRoutes from './admin/dashboard.routes.js';
import settingsRoutes from './settings.routes.js';
import tourRoutes from './tour.routes.js';
import leadRoutes from './lead.routes.js';
import bookingRoutes from './booking.routes.js';
import mainCategoryRoutes from './mainCategory.routes.js';
import contentRoutes from './content.routes.js';
import contactRoutes from './contact.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Tempo API is running' });
});

router.use('/admin', adminAuthRoutes);
router.use('/admin', adminDashboardRoutes);
router.use('/settings', settingsRoutes);
router.use('/tours', tourRoutes);
router.use('/main-categories', mainCategoryRoutes);
router.use('/content', contentRoutes);
router.use('/leads', leadRoutes);
router.use('/bookings', bookingRoutes);
router.use('/contact', contactRoutes);

export default router;
