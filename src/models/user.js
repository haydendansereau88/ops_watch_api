import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES, DEPARTMENTS } from '../constants/enums.js';

const userSchema = new mongoose.Schema({
  fullName: { 
    type: String, 
    required: true, 
    trim: true },

  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true },

  passwordHash: { 
    type: String, 
    required: true },

  role: { 
    type: String, 
    enum: Object.values(ROLES), 
    default: ROLES.EMPLOYEE },

  department: { 
    type: String, 
    enum: Object.values(DEPARTMENTS), 
    required: true },

  isActive: { 
    type: Boolean, 
    default: true },

  failedLoginAttempts: { 
    type: Number, 
    default: 0 },

  lockUntil: { type: Date },

  lastLoginAt: { type: Date },

  refreshTokens: [{ type: String }],

}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.failedLoginAttempts;
    delete ret.lockUntil;
    delete ret.refreshTokens;
    return ret;
  }
});

const User = mongoose.model('User', userSchema);
export default User;