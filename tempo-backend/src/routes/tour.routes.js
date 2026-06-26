import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { setUploadFolder, uploadTourImages, middlewareResolveUploads } from '../middleware/upload.js';
import {
  cancelTour,
  createTour,
  deleteTour,
  duplicateTour,
  endRecurrenceGroup,
  getAdminTourById,
  getPublicTourBySlug,
  getToursByGroup,
  initRecurrenceGroup,
  listAdminTours,
  listPublicTours,
  updateTour,
} from '../controllers/tour.controller.js';

const router = Router();

router.get('/', listPublicTours);
router.get('/manage/list', authenticateAdmin, listAdminTours);
router.get('/group/:groupId', authenticateAdmin, getToursByGroup);
router.get('/manage/:id', authenticateAdmin, getAdminTourById);
router.get('/by-slug/:slug', getPublicTourBySlug);

router.post(
  '/',
  authenticateAdmin,
  setUploadFolder('tours'),
  uploadTourImages,
  middlewareResolveUploads,
  createTour
);

router.post('/:id/init-recurrence', authenticateAdmin, initRecurrenceGroup);
router.post('/:id/duplicate', authenticateAdmin, duplicateTour);
router.patch('/group/:groupId/end', authenticateAdmin, endRecurrenceGroup);

router.put(
  '/:id',
  authenticateAdmin,
  setUploadFolder('tours'),
  uploadTourImages,
  middlewareResolveUploads,
  updateTour
);

router.patch('/:id/cancel', authenticateAdmin, cancelTour);
router.delete('/:id', authenticateAdmin, deleteTour);

export default router;
