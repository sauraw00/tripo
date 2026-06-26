import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import {
  createFaq,
  createTestimonial,
  deleteFaq,
  deleteTestimonial,
  listAdminFaqs,
  listAdminTestimonials,
  listPublicFaqs,
  listPublicTestimonials,
  updateFaq,
  updateTestimonial,
} from '../controllers/content.controller.js';

const router = Router();

router.get('/testimonials', listPublicTestimonials);
router.get('/faqs', listPublicFaqs);

router.get('/testimonials/manage/list', authenticateAdmin, listAdminTestimonials);
router.post('/testimonials', authenticateAdmin, createTestimonial);
router.put('/testimonials/:id', authenticateAdmin, updateTestimonial);
router.delete('/testimonials/:id', authenticateAdmin, deleteTestimonial);

router.get('/faqs/manage/list', authenticateAdmin, listAdminFaqs);
router.post('/faqs', authenticateAdmin, createFaq);
router.put('/faqs/:id', authenticateAdmin, updateFaq);
router.delete('/faqs/:id', authenticateAdmin, deleteFaq);

export default router;
