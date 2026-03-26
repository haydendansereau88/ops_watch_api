import { z } from 'zod';
import { DEPARTMENTS } from '../constants/enums.js';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().email().toLowerCase(),
  password: z.string()
    .min(8)
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character'),
  department: z.enum(Object.values(DEPARTMENTS))
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});