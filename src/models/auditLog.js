import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  actor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true },
  
  action: { 
    type: String, 
    required: true },

  entityType: { 
    type: String, 
    required: true },

  entityId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true },

  prev: { 
    type: mongoose.Schema.Types.Mixed },

  next: { 
    type: mongoose.Schema.Types.Mixed },

  ip: { type: String },

  userAgent: { type: String },

}, { timestamps: true });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;