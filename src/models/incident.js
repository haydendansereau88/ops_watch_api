import mongoose from 'mongoose';
import { SEVERITY, STATUS, VISIBILITY, SOURCE_SYSTEM, AFFECTED_SERVICES, DEPARTMENTS } from '../constants/enums.js';

const incidentSchema = new mongoose.Schema({
  incidentCode: { 
    type: String, 
    unique: true },

  title: { 
    type: String, 
    required: true, 
    trim: true, 
    minlength: 10, 
    maxlength: 100 },

  description: { 
    type: String, 
    required: true, 
    minlength: 30, 
    maxlength: 5000 },

  severity: { 
    type: String, 
    enum: Object.values(SEVERITY), 
    required: true },

  status: { 
    type: String, 
    enum: Object.values(STATUS), 
    default: STATUS.OPEN },

  visibility: { 
    type: String, 
    enum: Object.values(VISIBILITY), 
    default: VISIBILITY.INTERNAL },

  department: { 
    type: String, 
    enum: Object.values(DEPARTMENTS), 
    required: true },

  sourceSystem: { 
    type: String, 
    enum: Object.values(SOURCE_SYSTEM), 
    default: SOURCE_SYSTEM.MANUAL },

  affectedServices: [{ 
    type: String, 
    enum: AFFECTED_SERVICES }],

  tags: [{ 
    type: String, 
    lowercase: true, 
    trim: true }],

  reportedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true },

  assignedTo: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' },

  detectedAt: { 
    type: Date, 
    required: true },

  escalationLevel: { type: Number, default: 0 },

  resolvedAt: { type: Date },

  resolutionSummary: { type: String },

  rootCause: { type: String },

  escalationJustification: { type: String },

  metadata: { type: mongoose.Schema.Types.Mixed },

  isArchived: { type: Boolean, default: false },

}, { timestamps: true });

incidentSchema.index({ title: 'text', description: 'text' });
incidentSchema.index({ department: 1, status: 1 });
incidentSchema.index({ severity: 1, createdAt: -1 });
incidentSchema.index({ reportedBy: 1 });
incidentSchema.index({ assignedTo: 1 });

const Incident = mongoose.model('Incident', incidentSchema);

export default Incident;