import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import {
  setUploadFolder,
  uploadMainCategoryFiles,
  middlewareResolveUploads,
} from '../middleware/upload.js';
import {
  createMainCategory,
  deleteMainCategory,
  getAdminMainCategoryById,
  getPublicMainCategoryBySlug,
  listAdminMainCategories,
  listPublicMainCategories,
  updateMainCategory,
} from '../controllers/mainCategory.controller.js';

const router = Router();

router.get('/', listPublicMainCategories);
router.get('/by-slug/:slug', getPublicMainCategoryBySlug);

router.get('/manage/list', authenticateAdmin, listAdminMainCategories);
router.get('/manage/:id', authenticateAdmin, getAdminMainCategoryById);

router.post(
  '/',
  authenticateAdmin,
  setUploadFolder('main-categories'),
  uploadMainCategoryFiles,
  middlewareResolveUploads,
  createMainCategory
);

router.put(
  '/:id',
  authenticateAdmin,
  setUploadFolder('main-categories'),
  uploadMainCategoryFiles,
  middlewareResolveUploads,
  updateMainCategory
);

router.delete('/:id', authenticateAdmin, deleteMainCategory);

export default router;
