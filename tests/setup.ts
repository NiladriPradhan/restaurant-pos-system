import { beforeAll, afterAll } from 'vitest';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  // Use isolated test database name
  process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/restaurant_pos_test';
  process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
  process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_key_12345';
});

afterAll(() => {
  // Cleanup hook
});
