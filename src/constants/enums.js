export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  ADMIN: 'admin',
};

export const DEPARTMENTS = {
  SECURITY: 'security',
  INFRASTRUCTURE: 'infrastructure',
  BACKEND: 'backend',
  FRONTEND: 'frontend',
  DATA: 'data',
  DEVOPS: 'devops',
};

export const SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

export const STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
};

export const VISIBILITY = {
  PUBLIC: 'public',
  RESTRICTED: 'restricted',
};

export const SOURCE_SYSTEM = {
  MANUAL: 'manual',
  MONITORING: 'monitoring',
  ALERT: 'alert',
  EXTERNAL: 'external',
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

export const ESCALATION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const TAG_LIMITS = {
  MAX_TAGS: 10,
  MAX_TAG_LENGTH: 30,
};

export const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed'],
  closed: [],
};