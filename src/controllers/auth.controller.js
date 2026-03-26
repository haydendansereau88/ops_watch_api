import asyncWrapper from '../utils/asyncWrapper.js';
import * as authService from '../services/auth.service.js';

export const register = asyncWrapper(async (req, res) => {
  const user = await authService.registerUser(req.body);
  res.status(201).json({ success: true, data: user });
});

export const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.loginUser(email, password, req);
  res.status(200).json({ success: true, accessToken, refreshToken, data: user });
});

export const refresh = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshTokens(refreshToken);
  res.status(200).json({ success: true, ...tokens });
});

export const logout = asyncWrapper(async (req, res) => {
  const { refreshToken } = req.body;
  await authService.logoutUser(refreshToken);
  res.status(200).json({ success: true, message: 'Logged out' });
});

export const getMe = asyncWrapper(async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
});