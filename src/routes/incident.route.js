import { Router } from 'express';
import {
  createIncident, getIncident, listIncidents,
  updateIncident, resolveIncident, closeIncident, archiveIncident
} from '../controllers/incident.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import authorize from '../middlewares/authorize.js';
import validate from '../middlewares/validate.js';
import { createIncidentSchema, updateIncidentSchema, incidentParamSchema, incidentQuerySchema } from '../validators/incident.validator.js';

const router = Router();

router.use(authMiddleware);

router.use((req, res, next) => {
  console.log('incident router hit');
  next();
});

router.post('/', validate(createIncidentSchema), createIncident);
router.get('/', validate(incidentQuerySchema, 'query'), listIncidents);
router.get('/:id', validate(incidentParamSchema, 'params'), getIncident);
router.patch('/:id', validate(incidentParamSchema, 'params'), validate(updateIncidentSchema), updateIncident);
router.post('/:id/resolve', validate(incidentParamSchema, 'params'), authorize('manager', 'admin'), resolveIncident);
router.post('/:id/close', validate(incidentParamSchema, 'params'), authorize('admin'), closeIncident);
router.post('/:id/archive', validate(incidentParamSchema, 'params'), authorize('admin'), archiveIncident);

export default router;