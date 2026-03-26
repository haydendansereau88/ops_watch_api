import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import appError from '../utils/appError.js';
import createAuditLog from '../utils/auditLog.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const generateAccessToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, { expiresIn: '15m' });
};

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const registerUser = async ({ fullName, email, password, department }) => {
  const existing = await User.findOne({ email });
  if (existing) throw new appError('Registration failed', 400);

  const user = await User.create({
    fullName,
    email,
    passwordHash: password,
    department,
    role: 'employee',
  });

  return user;
};

export const loginUser = async (email, password, req) => {
  const user = await User.findOne({ email });

  // Generic error — never reveal if email or password was wrong
  const genericError = new appError('Invalid credentials', 401);

  if (!user) throw genericError;

  // Check lockout
  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new appError('Account locked, try again later', 423);
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    await createAuditLog(user._id, 'LOGIN_FAILURE', 'User', user._id, null, null, req);
    throw genericError;
  }

  // Reset on success
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  user.lastLoginAt = new Date();

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken();
  user.refreshTokens.push(hashToken(refreshToken));

  await user.save();
  await createAuditLog(user._id, 'LOGIN_SUCCESS', 'User', user._id, null, null, req);


  return { user, accessToken, refreshToken };
};

export const refreshTokens = async (token) => {
  const hashed = hashToken(token);
  const user = await User.findOne({ refreshTokens: hashed });
  if (!user) throw new appError('Invalid refresh token', 401);


  user.refreshTokens = user.refreshTokens.filter(t => t !== hashed);
  const newRefreshToken = generateRefreshToken();
  user.refreshTokens.push(hashToken(newRefreshToken));
  const accessToken = generateAccessToken(user._id, user.role);

  await user.save();
  return { accessToken, refreshToken: newRefreshToken };
};

export const logoutUser = async (token) => {
  const hashed = hashToken(token);
  await User.findOneAndUpdate(
    { refreshTokens: hashed },
    { $pull: { refreshTokens: hashed } }
  );
};