import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/authorize.js';

const router = Router();

router.use(authMiddleware);
router.use(authorize(['admin']));

router.get('/', getAuditLogs);

export default router;