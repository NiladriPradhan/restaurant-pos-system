import { describe, it, expect } from 'vitest';
import { generateTestToken } from '../../../../tests/utils/auth.js';
import jwt from 'jsonwebtoken';

describe('Authentication Module Tests', () => {
  it('should generate a valid JWT token with user payload', () => {
    const token = generateTestToken({ userId: '123', email: 'test@pos.com', role: 'admin' });
    expect(token).toBeDefined();

    const decoded = jwt.decode(token) as any;
    expect(decoded.email).toBe('test@pos.com');
    expect(decoded.role).toBe('admin');
  });

  it('should reject invalid or expired tokens gracefully', () => {
    const invalidToken = 'invalid.jwt.token';
    expect(() => {
      jwt.verify(invalidToken, 'secret');
    }).toThrow();
  });
});
