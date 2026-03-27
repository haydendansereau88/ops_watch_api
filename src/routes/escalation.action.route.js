import { Router } from 'express';
import { approveEscalation, rejectEscalation } from '../controllers/escalation.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/authorize.js';
import validate from '../middlewares/validate.js';
import { escalationParamSchema } from '../validators/escalation.validator.js';

const router = Router();

router.use(authMiddleware);
router.use(authorize(['manager', 'admin']));

router.post('/:id/approve', validate(escalationParamSchema, 'params'), approveEscalation);
router.post('/:id/reject', validate(escalationParamSchema, 'params'), rejectEscalation);

export default router;