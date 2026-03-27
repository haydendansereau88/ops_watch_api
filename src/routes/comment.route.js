import { Router } from 'express';
import { createComment, listComments, deleteComment } from '../controllers/comment.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.js';
import { createCommentSchema, commentParamSchema } from '../validators/comment.validator.js';
import { incidentParamSchema } from '../validators/incident.validator.js';
import { commentLimiter } from '../middlewares/rateLimiter.js';

const router = Router({ mergeParams: true });

router.use(authMiddleware);

router.post('/', commentLimiter, validate(incidentParamSchema, 'params'), validate(createCommentSchema), createComment);
router.get('/', validate(incidentParamSchema, 'params'), listComments);

export default router;