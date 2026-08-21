import jwt from 'jsonwebtoken';

export interface TestUserPayload {
  userId: string;
  email: string;
  role: 'admin' | 'manager' | 'cashier' | 'kitchen' | 'waiter';
  permissions: string[];
}

export function generateTestToken(payload: Partial<TestUserPayload> = {}): string {
  const defaultPayload: TestUserPayload = {
    userId: '507f1f77bcf86cd799439011',
    email: 'admin@restaurant.com',
    role: 'admin',
    permissions: ['*'],
    ...payload,
  };

  const secret = process.env.JWT_SECRET || 'test_jwt_secret_key_12345';
  return jwt.sign(defaultPayload, secret, { expiresIn: '1h' });
}

export function getAuthHeader(token?: string): { Authorization: string } {
  const authToken = token || generateTestToken();
  return { Authorization: `Bearer ${authToken}` };
}
