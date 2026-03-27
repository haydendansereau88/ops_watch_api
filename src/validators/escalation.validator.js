import { z } from 'zod';
import { DEPARTMENTS } from '../constants/enums.js';

export const createEscalationSchema = z.object({
  reason: z.string().trim().min(20, 'Reason must be at least 20 characters'),
  targetTeam: z.enum(Object.values(DEPARTMENTS)),
  priorityOverride: z.enum(['high', 'critical']).optional(),
});

export const escalationParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid escalation ID'),
});