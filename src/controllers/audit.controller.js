import asyncWrapper from '../utils/asyncWrapper.js';
import AuditLog from '../models/AuditLog.js';

export const getAuditLogs = asyncWrapper(async (req, res) => {
  const { page = 1, limit = 20, entityType, action, actor } = req.query;

  const filter = {};
  if (entityType) filter.entityType = entityType;
  if (action) filter.action = action;
  if (actor) filter.actor = actor;

  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'fullName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: logs,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
});