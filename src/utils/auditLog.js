import AuditLog from '../models/AuditLog.js';

const createAuditLog = async (actor, action, entityType, entityId, prev, next, req) => {
  try {
    await AuditLog.create({
      actor,
      action,
      entityType,
      entityId,
      prev,
      next,
      ip: req?.ip,
      userAgent: req?.headers?.['user-agent'],
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
};

export default createAuditLog;