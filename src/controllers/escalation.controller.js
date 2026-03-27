import asyncWrapper from '../utils/asyncWrapper.js';
import Escalation from '../models/escalation.js';
import Incident from '../models/Incident.js';
import appError from '../utils/appError.js';
import createAuditLog from '../utils/auditLog.js';

export const createEscalation = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (['closed'].includes(incident.status)) throw new appError('Cannot escalate a closed incident', 400);

  // targetTeam must be different from incident department
  if (req.body.targetTeam === incident.department) {
    throw new appError('Target team must be different from the incident department', 400);
  }

  if (req.body.priorityOverride && !['high', 'critical'].includes(incident.severity)) {
  throw new appError('Priority override is only allowed for high or critical incidents', 400);
}

  const escalation = await Escalation.create({
    incident: req.params.id,
    escalatedBy: req.user._id,
    reason: req.body.reason,
    targetTeam: req.body.targetTeam,
    priorityOverride: req.body.priorityOverride,
    escalatedAt: new Date(),
  });

  // Increment escalation level on incident
  incident.escalationLevel += 1;
  await incident.save();

  await createAuditLog(req.user._id, 'ESCALATION_CREATE', 'Escalation', escalation._id, null, escalation.toObject(), req);

  res.status(201).json({ success: true, data: escalation });
});

export const listEscalations = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);

  const escalations = await Escalation.find({ incident: req.params.id })
    .populate('escalatedBy', 'fullName email')
    .populate('approvedBy', 'fullName email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: escalations });
});

export const approveEscalation = asyncWrapper(async (req, res) => {
  const escalation = await Escalation.findById(req.params.id);
  if (!escalation) throw new appError('Escalation not found', 404);
  if (escalation.status !== 'pending') throw new appError('Only pending escalations can be approved', 400);

  const prev = escalation.toObject();
  escalation.status = 'approved';
  const incident = await Incident.findById(escalation.incident);
  if (incident && incident.status === 'investigating') {
  incident.status = 'escalated';
  await incident.save();
}
  escalation.approvedBy = req.user._id;
  escalation.resolvedAt = new Date();
  await escalation.save();

  await createAuditLog(req.user._id, 'ESCALATION_APPROVE', 'Escalation', escalation._id, prev, escalation.toObject(), req);

  res.status(200).json({ success: true, data: escalation });
});

export const rejectEscalation = asyncWrapper(async (req, res) => {
  const escalation = await Escalation.findById(req.params.id);
  if (!escalation) throw new appError('Escalation not found', 404);
  if (escalation.status !== 'pending') throw new appError('Only pending escalations can be rejected', 400);

  const prev = escalation.toObject();
  escalation.status = 'rejected';
  escalation.approvedBy = req.user._id;
  escalation.resolvedAt = new Date();
  await escalation.save();

  await createAuditLog(req.user._id, 'ESCALATION_REJECT', 'Escalation', escalation._id, prev, escalation.toObject(), req);

  res.status(200).json({ success: true, data: escalation });
});