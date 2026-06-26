import { Router } from 'express';
import { authenticateAdmin } from '../../middleware/auth.js';
import {
  getMe,
  listSessions,
  login,
  logout,
  revokeSession,
} from '../../controllers/admin/auth.controller.js';

const router = Router();

router.post('/login', login);
router.post('/logout', authenticateAdmin, logout);
router.get('/me', authenticateAdmin, getMe);
router.get('/sessions', authenticateAdmin, listSessions);
router.delete('/sessions/:id', authenticateAdmin, revokeSession);

export default router;
