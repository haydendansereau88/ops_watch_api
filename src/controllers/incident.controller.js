import asyncWrapper from '../utils/asyncWrapper.js';
import Incident from '../models/Incident.js';
import User from '../models/User.js';
import appError from '../utils/appError.js';
import createAuditLog from '../utils/auditLog.js';
import { generateIncidentCode } from '../services/incident.service.js';
import { ALLOWED_TRANSITIONS } from '../constants/enums.js';
import Escalation from '../models/escalation.js'

export const createIncident = asyncWrapper(async (req, res) => {

    console.log('createIncident hit');
    const incidentCode = await generateIncidentCode(req.body.department);
    const incident = await Incident.create({
    ...req.body,
    incidentCode,
    reportedBy: req.user._id,
  });

  await createAuditLog(req.user._id, 'INCIDENT_CREATE', 'Incident', incident._id, null, incident.toObject(), req);
  res.status(201).json({ success: true, data: incident });
});


export const getIncident = asyncWrapper(async (req, res) => {
    const incident = await Incident.findById(req.params.id)
        .populate('reportedBy', 'fullName email')
        .populate('assignedTo', 'fullName email');

    if (!incident) throw new appError('Incident not found', 404);
    if (incident.visibility === 'restricted' && req.user.role === 'employee' && 
        incident.reportedBy._id.toString() !== req.user._id.toString()) {
        throw new appError('Access denied', 403);
    }

    res.status(200).json({ success: true, data: incident });
});

export const listIncidents = asyncWrapper(async (req, res) => {
    const { page, limit, sort, severity, status, department, visibility, tag, search, from, to } = req.query;

    const filter = { isArchived: false };
    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (visibility) filter.visibility = visibility;
    if (req.query.reportedBy) filter.reportedBy = req.query.reportedBy;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
    if (tag) filter.tags = tag;
    if (from || to) {
        filter.createdAt = {};
        if (from) filter.createdAt.$gte = new Date(from);
        if (to) filter.createdAt.$lte = new Date(to);
    }

    // Employees can't see restricted incidents unless they reported them
    if (req.user.role === 'employee') {
        filter.$or = [
        { visibility: 'internal' },
        { visibility: 'restricted', reportedBy: req.user._id },
        ];
    }

    const sortField = sort?.startsWith('-') ? { [sort.slice(1)]: -1 } : { [sort || 'createdAt']: -1 };
    const skip = (page - 1) * limit;

    if (search) filter.$text = { $search: search };
    const query = Incident.find(filter).sort(sortField).skip(skip).limit(limitNum);
    const [incidents, total] = await Promise.all([query, Incident.countDocuments(filter)]);

    res.status(200).json({
        success: true,
        data: incidents,
        pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  });
});

export const updateIncident = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (incident.isArchived) throw new appError('Cannot update archived incident', 400);

  // Ownership checks
  if (req.user.role === 'employee' && incident.reportedBy.toString() !== req.user._id.toString()) {
    throw new appError('You can only update your own incidents', 403);
  }
  if (req.user.role === 'manager' && incident.department !== req.user.department) {
    throw new appError('You can only update incidents in your department', 403);
  }

  if (req.body.severity) {
  const levels = ['low', 'medium', 'high', 'critical'];
  const currentIdx = levels.indexOf(incident.severity);
  const newIdx = levels.indexOf(req.body.severity);
  if (currentIdx - newIdx > 1) throw new appError('Cannot downgrade severity by more than one level', 400);
}

// Inactive user assignment check
if (req.body.assignedTo) {
  const assignee = await User.findById(req.body.assignedTo);
  if (!assignee || !assignee.isActive) throw new appError('Cannot assign to inactive or non-existent user', 400);
}

// Resolution summary protection
if (incident.status === 'resolved' && req.body.resolutionSummary === '') {
  throw new appError('Cannot clear resolution summary on a resolved incident', 400);
}



  // Status transition check
  if (req.body.status) {
    const allowed = ALLOWED_TRANSITIONS[incident.status];
    if (!allowed.includes(req.body.status)) {
      throw new appError(`Cannot transition from ${incident.status} to ${req.body.status}`, 400);
    }
  }

  const prev = incident.toObject();
  const updated = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await createAuditLog(req.user._id, 'INCIDENT_UPDATE', 'Incident', incident._id, prev, updated.toObject(), req);

  res.status(200).json({ success: true, data: updated });
});

export const resolveIncident = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (!['manager', 'admin'].includes(req.user.role)) throw new appError('Forbidden', 403);

  const allowed = ALLOWED_TRANSITIONS[incident.status];
  if (!allowed.includes('resolved')) throw new appError(`Cannot resolve incident with status ${incident.status}`, 400);

  if (!req.body.resolutionSummary || !req.body.rootCause) {
    throw new appError('Resolution summary and root cause are required', 400);
  }

  const prev = incident.toObject();
  incident.status = 'resolved';
  incident.resolutionSummary = req.body.resolutionSummary;
  incident.rootCause = req.body.rootCause;
  incident.resolvedAt = new Date();
  await incident.save();

  await createAuditLog(req.user._id, 'INCIDENT_RESOLVE', 'Incident', incident._id, prev, incident.toObject(), req);
  res.status(200).json({ success: true, data: incident });
});

export const closeIncident = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (req.user.role !== 'admin') throw new appError('Forbidden', 403);

  if (incident.severity === 'critical') {
  const escalationCount = await Escalation.countDocuments({ incident: incident._id });
  if (escalationCount === 0) {
    throw new appError('Critical incidents require at least one escalation before closing', 400);
  }
}

  const allowed = ALLOWED_TRANSITIONS[incident.status];
  if (!allowed.includes('closed')) throw new appError(`Cannot close incident with status ${incident.status}`, 400);

  const prev = incident.toObject();
  incident.status = 'closed';
  await incident.save();

  await createAuditLog(req.user._id, 'INCIDENT_CLOSE', 'Incident', incident._id, prev, incident.toObject(), req);
  res.status(200).json({ success: true, data: incident });
});

export const archiveIncident = asyncWrapper(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new appError('Incident not found', 404);
  if (req.user.role !== 'admin') throw new appError('Forbidden', 403);

  incident.isArchived = true;
  await incident.save();

  await createAuditLog(req.user._id, 'INCIDENT_ARCHIVE', 'Incident', incident._id, null, null, req);
  res.status(200).json({ success: true, data: incident });
});