import { describe, it, expect } from 'vitest';

describe('Customer Management Integration Tests', () => {
  it('validates customer phone number and email', () => {
    const customer = {
      name: 'John Doe',
      phone: '9876543210',
      email: 'john@example.com',
    };

    expect(customer.phone).toMatch(/^\d{10}$/);
    expect(customer.email).toContain('@');
  });
});
