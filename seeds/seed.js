import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Incident from '../src/models/Incident.js';
import Comment from '../src/models/Comment.js';
import Escalation from '../src/models/escalation.js';
import AuditLog from '../src/models/AuditLog.js';
import Counter from '../src/models/Counter.js';

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany();
  await Incident.deleteMany();
  await Comment.deleteMany();
  await Escalation.deleteMany();
  await AuditLog.deleteMany();
  await Counter.deleteMany();
  console.log('Cleared existing data');

  // Create users — passwordHash field is plain text here, pre-save hook hashes it
  const employee = await User.create({
    fullName: 'Kate Wilson',
    email: 'kate@opswatch.com',
    passwordHash: 'Password123!',
    role: 'employee',
    department: 'infrastructure',
  });

  const manager = await User.create({
    fullName: 'Caleb Martinez',
    email: 'caleb@opswatch.com',
    passwordHash: 'Password123!',
    role: 'manager',
    department: 'security',
  });

  const admin = await User.create({
    fullName: 'Chloe Thompson',
    email: 'chloe@opswatch.com',
    passwordHash: 'Password123!',
    role: 'admin',
    department: 'compliance',
  });

  console.log('Users created');

  // Create incidents
  const incident1 = await Incident.create({
    incidentCode: 'INC-INFRASTRUCTURE-2026-000001',
    title: 'Users unable to log into the platform',
    description: 'Multiple users have reported being unable to log in since this morning. Support tickets are coming in and the issue appears to be widespread across all regions.',
    severity: 'high',
    status: 'open',
    visibility: 'internal',
    department: 'infrastructure',
    sourceSystem: 'manual',
    affectedServices: ['auth-service', 'api-gateway'],
    tags: ['login', 'outage', 'users'],
    reportedBy: employee._id,
    detectedAt: new Date('2026-03-26T08:00:00Z'),
  });

  const incident2 = await Incident.create({
    incidentCode: 'INC-SECURITY-2026-000001',
    title: 'Suspicious login attempts detected on admin accounts',
    description: 'Several admin accounts have had repeated failed login attempts from unknown IP addresses over the past two hours. Possible brute force attack in progress.',
    severity: 'critical',
    status: 'investigating',
    visibility: 'restricted',
    department: 'security',
    sourceSystem: 'alert',
    affectedServices: ['auth-service', 'database'],
    tags: ['security', 'logins', 'urgent'],
    reportedBy: manager._id,
    detectedAt: new Date('2026-03-26T09:00:00Z'),
    escalationJustification: 'Potential attack on admin accounts needs immediate escalation before accounts are compromised',
    escalationLevel: 1,
  });

  const incident3 = await Incident.create({
    incidentCode: 'INC-PAYMENTS-2026-000001',
    title: 'Payments failing at checkout for some users',
    description: 'Some users are reporting that their payments are failing at the checkout page. The issue started around 10am and seems to affect about 20 percent of transactions.',
    severity: 'high',
    status: 'resolved',
    visibility: 'internal',
    department: 'payments',
    sourceSystem: 'manual',
    affectedServices: ['payment-service', 'api-gateway'],
    tags: ['payments', 'checkout', 'users'],
    reportedBy: employee._id,
    detectedAt: new Date('2026-03-25T10:00:00Z'),
    resolutionSummary: 'Restarted the payment service and the issue cleared up on its own',
    rootCause: 'A bad deployment earlier in the day caused the payment service to crash under load',
    resolvedAt: new Date('2026-03-25T12:00:00Z'),
  });

  const incident4 = await Incident.create({
    incidentCode: 'INC-INFRASTRUCTURE-2026-000002',
    title: 'Website loading slowly for users in Europe',
    description: 'Users in Europe are reporting very slow page load times. Everything looks fine on our end but the complaints started coming in around 6am this morning.',
    severity: 'medium',
    status: 'closed',
    visibility: 'internal',
    department: 'infrastructure',
    sourceSystem: 'external',
    affectedServices: ['cdn', 'api-gateway'],
    tags: ['slow', 'europe', 'cdn'],
    reportedBy: manager._id,
    detectedAt: new Date('2026-03-24T06:00:00Z'),
    resolutionSummary: 'Turned out to be an issue with our CDN provider, they fixed it on their end',
    rootCause: 'CDN provider had an outage in their European data centers',
    resolvedAt: new Date('2026-03-24T10:00:00Z'),
  });

  const incident5 = await Incident.create({
    incidentCode: 'INC-COMPLIANCE-2026-000001',
    title: 'Old customer data found that should have been deleted',
    description: 'During a routine check we found customer data that should have been deleted 90 days ago still sitting in the database. This needs to be cleaned up before it becomes a bigger issue.',
    severity: 'high',
    status: 'open',
    visibility: 'restricted',
    department: 'compliance',
    sourceSystem: 'monitoring',
    affectedServices: ['database', 'storage'],
    tags: ['compliance', 'data', 'cleanup'],
    reportedBy: admin._id,
    detectedAt: new Date('2026-03-26T07:00:00Z'),
    escalationJustification: 'Data retention violation needs to be escalated before regulators get involved',
    escalationLevel: 0,
  });

  console.log('Incidents created');

  // Update counters
  await Counter.create({ department: 'infrastructure', seq: 2 });
  await Counter.create({ department: 'security', seq: 1 });
  await Counter.create({ department: 'payments', seq: 1 });
  await Counter.create({ department: 'compliance', seq: 1 });

  // Create comments
  await Comment.create({
    incident: incident1._id,
    author: employee._id,
    message: 'I think I found it — looks like something broke after last nights deployment. Looking into it now.',
    isInternal: false,
  });

  await Comment.create({
    incident: incident1._id,
    author: manager._id,
    message: 'Internal only: do not post anything public yet, waiting to hear back from the dev team before we say anything.',
    isInternal: true,
  });

  await Comment.create({
    incident: incident2._id,
    author: manager._id,
    message: 'We have temporarily locked the affected accounts while we investigate. Will update shortly.',
    isInternal: false,
  });

  console.log('Comments created');

  // Create escalation
  await Escalation.create({
    incident: incident2._id,
    escalatedBy: manager._id,
    reason: 'Multiple admin accounts are being targeted and we need the compliance team looped in before this gets worse',
    targetTeam: 'compliance',
    priorityOverride: 'critical',
    status: 'approved',
    approvedBy: admin._id,
    escalatedAt: new Date('2026-03-26T09:30:00Z'),
    resolvedAt: new Date('2026-03-26T10:00:00Z'),
  });

  console.log('Escalations created');
  console.log('');
  console.log('Seed complete. Login credentials:');
  console.log('  kate@opswatch.com   — employee');
  console.log('  caleb@opswatch.com  — manager');
  console.log('  chloe@opswatch.com  — admin');
  console.log('  Password: Password123!');

  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});