import { Router } from 'express';
import { createEscalation, listEscalations, approveEscalation, rejectEscalation } from '../controllers/escalation.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/authorize.js';
import validate from '../middlewares/validate.js';
import { createEscalationSchema, escalationParamSchema } from '../validators/escalation.validator.js';
import { incidentParamSchema } from '../validators/incident.validator.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.post('/', authorize(['manager', 'admin']), validate(incidentParamSchema, 'params'), validate(createEscalationSchema), createEscalation);
router.get('/', validate(incidentParamSchema, 'params'), listEscalations);

export default router;