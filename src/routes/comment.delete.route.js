import { Router } from 'express';
import { deleteComment } from '../controllers/comment.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.js';
import { commentParamSchema } from '../validators/comment.validator.js';

const router = Router();

router.use(authMiddleware);

router.delete('/:commentId', validate(commentParamSchema, 'params'), deleteComment);

export default router;