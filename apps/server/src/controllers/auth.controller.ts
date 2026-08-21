import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import { sendSuccess, sendCreated } from '../utils/api-response.js';
import type { LoginInput, RefreshTokenInput, RegisterAdminInput } from '@restaurant-pos/validation';

export async function registerAdmin(
  req: Request<object, object, RegisterAdminInput>,
  res: Response,
) {
  const result = await authService.registerAdmin(req.body);
  return sendCreated(res, result, 'Admin user registered successfully.');
}

export async function login(req: Request<object, object, LoginInput>, res: Response) {
  const result = await authService.login(req.body);
  return sendSuccess(res, result, 'Login successful.');
}

export async function refreshAccessToken(
  req: Request<object, object, RefreshTokenInput>,
  res: Response,
) {
  const result = await authService.refreshAccessToken(req.body.refreshToken);
  return sendSuccess(res, result, 'Access token refreshed successfully.');
}

export async function getProfile(req: Request, res: Response) {
  // req.user is guaranteed to exist and have userId if it passes the authenticate middleware
  const result = await authService.getProfile(req.user!.userId.toString());
  return sendSuccess(res, result, 'User profile retrieved successfully.');
}
