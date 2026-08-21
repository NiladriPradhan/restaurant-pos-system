import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';
import type { AuthTokenPayload } from '../types/express.js';

export function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, jwtConfig.accessSecret, {
    expiresIn: jwtConfig.accessExpires as any,
  });
}

export function signRefreshToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, jwtConfig.refreshSecret, {
    expiresIn: jwtConfig.refreshExpires as any,
  });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  return jwt.verify(token, jwtConfig.accessSecret) as AuthTokenPayload;
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  return jwt.verify(token, jwtConfig.refreshSecret) as AuthTokenPayload;
}
