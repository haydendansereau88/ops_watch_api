import asyncWrapper from '../utils/asyncWrapper.js';
import Comment from '../models/Comment.js';
import Incident from '../models/Incident.js';
import appError from '../utils/appError.js';
import createAuditLog from '../utils/auditLog.js';

export const createComment = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (incident.isArchived) throw new appError('Cannot comment on archived incident', 400);

  // Only manager/admin can post internal notes
  if (req.body.isInternal && req.user.role === 'employee') {
    throw new appError('Employees cannot post internal notes', 403);
  }

  const comment = await Comment.create({
    incident: req.params.id,
    author: req.user._id,
    message: req.body.message,
    isInternal: req.body.isInternal || false,
  });

  res.status(201).json({ success: true, data: comment });
});

export const listComments = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);

  const filter = { incident: req.params.id };

  // Employees can't see internal notes
  if (req.user.role === 'employee') {
    filter.isInternal = false;
  }

  const comments = await Comment.find(filter)
    .populate('author', 'fullName email role')
    .sort({ createdAt: 1 });

  res.status(200).json({ success: true, data: comments });
});

export const deleteComment = asyncWrapper(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new appError('Comment not found', 404);

  const isAuthor = comment.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  // Author can delete within 15 minutes, admin can always delete
  if (!isAdmin) {
    if (!isAuthor) throw new appError('You can only delete your own comments', 403);
    const ageMinutes = (Date.now() - comment.createdAt.getTime()) / 1000 / 60;
    if (ageMinutes > 15) throw new appError('You can only delete comments within 15 minutes of posting', 403);
  }

  await comment.deleteOne();
  await createAuditLog(req.user._id, 'COMMENT_DELETE', 'Comment', comment._id, comment.toObject(), null, req);

  res.status(200).json({ success: true, message: 'Comment deleted' });
});