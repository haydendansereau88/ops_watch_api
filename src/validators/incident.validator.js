import { z } from 'zod';
import { SEVERITY, STATUS, VISIBILITY, SOURCE_SYSTEM, DEPARTMENTS, AFFECTED_SERVICES, TAG_LIMITS  } from '../constants/enums.js';

const FAKE_PATTERNS = /^(test|aaa+|lorem ipsum|123+|asdf|foo|bar)$/i;
const REPEATED_SPECIAL = /([^a-zA-Z0-9\s])\1{2,}/;

export const createIncidentSchema = z.object({
  title: z.string()
    .trim()
    .min(10, 'Title must be at least 10 characters')
    .max(100, 'Title must be at most 100 characters')
    .refine(val => !REPEATED_SPECIAL.test(val), 'Title contains repeated special characters'),

  description: z.string()
    .trim()
    .min(30, 'Description must be at least 30 characters')
    .max(5000)
    .refine(val => !FAKE_PATTERNS.test(val.trim()), 'Description appears to be placeholder text'),

  severity: z.enum(Object.values(SEVERITY)),

  status: z.enum(Object.values(STATUS)).optional(),

  visibility: z.enum(Object.values(VISIBILITY)).optional(),

  department: z.enum(Object.values(DEPARTMENTS)),

  sourceSystem: z.enum(Object.values(SOURCE_SYSTEM)).optional(),

  detectedAt: z.string()
    .datetime('detectedAt must be a valid ISO date')
    .refine(val => new Date(val) <= new Date(), 'detectedAt cannot be in the future'),
    
    escalationJustification: z.string().min(20, 'Escalation justification must be at least 20 characters').optional(),

    affectedServices: z.array(z.enum(AFFECTED_SERVICES))
    .refine(val => new Set(val).size === val.length, 'Affected services must be unique')
    .optional()
    .default([]),

  tags: z.array(
    z.string()
      .toLowerCase()
      .trim()
      .max(TAG_LIMITS.MAX_TAG_LENGTH, `Tag must be at most ${TAG_LIMITS.MAX_TAG_LENGTH} characters`)
      .regex(/^[a-z0-9-]+$/, 'Tags can only contain lowercase letters, numbers, and hyphens')
  )
  .max(TAG_LIMITS.MAX_TAGS, `Maximum ${TAG_LIMITS.MAX_TAGS} tags allowed`)
  .refine(val => new Set(val).size === val.length, 'Tags must be unique')
  .optional(),
}) 
.refine(data => {
  if (data.severity === 'critical') {
    return data.affectedServices && data.affectedServices.length >= 2;
  }
  return true;
}, { message: 'Critical incidents must have at least 2 affected services', path: ['affectedServices'] })

.refine(data => {
  if (data.severity === 'critical') {
    return !!data.escalationJustification;
  }
  return true;
}, { message: 'Critical incidents require an escalation justification', path: ['escalationJustification'] })

.refine(data => {
  if (data.severity === 'critical') {
    return data.visibility === 'restricted';
  }
  return true;
}, { message: 'Critical incidents must have restricted visibility', path: ['visibility'] });


export const updateIncidentSchema = z.object({
  title: z.string().trim().min(10).max(100).optional(),

  description: z.string().trim().min(30).max(5000).optional(),

  severity: z.enum(Object.values(SEVERITY)).optional(),

  visibility: z.enum(Object.values(VISIBILITY)).optional(),

  department: z.enum(Object.values(DEPARTMENTS)).optional(),

  affectedServices: z.array(z.enum(AFFECTED_SERVICES)).optional(),

  tags: z.array(z.string().toLowerCase().trim().max(TAG_LIMITS.MAX_TAG_LENGTH)).max(TAG_LIMITS.MAX_TAGS).optional(),

  assignedTo: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID').optional(),

  metadata: z.record(z.unknown())
  .refine(val => !Object.keys(val).some(k => k.startsWith('$') || k.includes('.')),'Metadata contains forbidden keys')
  .optional(),

  status: z.enum(Object.values(STATUS)).optional()
  .refine(val => !val || !['resolved', 'closed'].includes(val), 'Use dedicated endpoints to resolve or close incidents'),
});

export const incidentParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid incident ID'),
});

export const incidentQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    sort: z.enum(['createdAt', '-createdAt', 'severity', '-severity']).default('-createdAt'),

    severity: z.enum(Object.values(SEVERITY)).optional(),

    status: z.enum(Object.values(STATUS)).optional(),

    department: z.enum(Object.values(DEPARTMENTS)).optional(),

    visibility: z.enum(Object.values(VISIBILITY)).optional(),

    tag: z.string().optional(),

    search: z.string().optional(),

    from: z.string().datetime().optional(),

    to: z.string().datetime().optional(),

    reportedBy: z.string().regex(/^[a-f\d]{24}$/i).optional(),
    
    assignedTo: z.string().regex(/^[a-f\d]{24}$/i).optional(),

}).refine(data => {
  if (data.from && data.to) {
    return new Date(data.from) <= new Date(data.to);
  }
  return true;
}, { message: 'from must be before to', path: ['from'] });