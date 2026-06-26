import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth.js';
import { createContact, listContacts } from '../controllers/contact.controller.js';

const router = Router();

router.post('/', createContact);
router.get('/', authenticateAdmin, listContacts);

export default router;
