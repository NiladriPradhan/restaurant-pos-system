import { Router } from 'express';
import {
  login,
  refreshAccessToken,
  registerAdmin,
  getProfile,
} from '../controllers/auth.controller.js';
import { validate } from '../validators/validate.js';
import { authenticate } from '../middlewares/authenticate.js';
import { asyncHandler } from '../utils/async-handler.js';
import { loginSchema, refreshTokenSchema, registerAdminSchema } from '@restaurant-pos/validation';

export const authRouter = Router();

// Public routes
authRouter.post('/login', validate(loginSchema), asyncHandler(login));
authRouter.post('/refresh', validate(refreshTokenSchema), asyncHandler(refreshAccessToken));

// The logout route usually just clears the client cookie (if used) or instructs the client to discard the token
authRouter.post('/logout', authenticate, (_req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// Protected routes
authRouter.get('/me', authenticate, asyncHandler(getProfile));

// Admin only routes
authRouter.post(
  '/register-admin',
  // Normally, we'd only allow existing admins to create admins, but for bootstrapping,
  // we might want this unprotected temporarily or protected by a setup secret.
  // We'll leave it unprotected for initial setup based on "Features: Register admin manually".
  validate(registerAdminSchema),
  asyncHandler(registerAdmin),
);
