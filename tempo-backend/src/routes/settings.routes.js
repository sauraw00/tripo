import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { setUploadFolder, uploadSettingsFiles, middlewareResolveUploads } from '../middleware/upload.js';
import {
  getPublicSettings,
  getSettings,
  updateSettings,
} from '../controllers/settings.controller.js';

const router = Router();

router.get('/public', getPublicSettings);
router.get('/', authenticateAdmin, getSettings);
router.put(
  '/',
  authenticateAdmin,
  setUploadFolder('settings'),
  uploadSettingsFiles,
  middlewareResolveUploads,
  updateSettings
);

export default router;
