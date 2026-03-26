export const DEPARTMENTS = {
  SECURITY: 'security',
  PAYMENTS: 'payments',
  INFRASTRUCTURE: 'infrastructure',
  COMPLIANCE: 'compliance',
};

export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  ADMIN: 'admin',
};

export const STATUS = {
  OPEN: 'open',
  INVESTIGATING: 'investigating',
  ESCALATED: 'escalated',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};

export const VISIBILITY = {
  INTERNAL: 'internal',
  RESTRICTED: 'restricted',
};

export const ALLOWED_TRANSITIONS = {
  open: ['investigating'],
  investigating: ['escalated', 'resolved'],
  escalated: ['investigating', 'resolved'],
  resolved: ['closed'],
  closed: [],
};

export const AFFECTED_SERVICES = [
  'auth-service',
  'payment-service',
  'notification-service',
  'api-gateway',
  'database',
  'storage',
  'cdn',
  'email-service',
];

export const SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

export const SOURCE_SYSTEM = {
  MANUAL: 'manual',
  MONITORING: 'monitoring',
  ALERT: 'alert',
  EXTERNAL: 'external',
};

export const TAG_LIMITS = {
  MAX_TAGS: 10,
  MAX_TAG_LENGTH: 30,
};

export const ESCALATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};