import mongoose from 'mongoose';
import { ESCALATION_STATUS, DEPARTMENTS } from '../constants/enums.js';

const escalationSchema = new mongoose.Schema({
  incident: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Incident', 
    required: true },

  escalatedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true },

  reason: { 
    type: String, 
    required: true, 
    minlength: 20 },

  targetTeam: { 
    type: String, 
    enum: Object.values(DEPARTMENTS), 
    required: true },

  priorityOverride: { 
    type: String, 
    enum: ['high', 'critical'] },

  status: { 
    type: String, 
    enum: Object.values(ESCALATION_STATUS), 
    default: ESCALATION_STATUS.PENDING },

  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' },

  resolvedAt: { type: Date },

}, { timestamps: true });

const Escalation = mongoose.model('Escalation', escalationSchema);
export default Escalation;