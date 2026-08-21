import { beforeAll } from 'vitest';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/restaurant_pos_test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
});
