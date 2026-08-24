import { describe, it, expect } from 'vitest';
import { isOriginAllowed } from '../../src/app.js';

describe('CORS Origin Validation', () => {
  it('should allow exact origin match', () => {
    const allowed = ['https://restaurant-pos-system-client.vercel.app', 'http://localhost:5173'];
    expect(isOriginAllowed('https://restaurant-pos-system-client.vercel.app', allowed)).toBe(true);
    expect(isOriginAllowed('http://localhost:5173', allowed)).toBe(true);
  });

  it('should reject unauthorized origins', () => {
    const allowed = ['https://restaurant-pos-system-client.vercel.app'];
    expect(isOriginAllowed('https://evil-site.com', allowed)).toBe(false);
  });

  it('should allow Vercel preview deployment URLs when vercel domain is configured', () => {
    const allowed = ['https://restaurant-pos-system-client.vercel.app'];
    const previewUrl = 'https://restaurant-pos-system-client-4qd078uv7-niladripradhans-projects.vercel.app';
    expect(isOriginAllowed(previewUrl, allowed)).toBe(true);
  });

  it('should support wildcard patterns', () => {
    const allowed = ['https://*.vercel.app'];
    const previewUrl = 'https://restaurant-pos-system-client-4qd078uv7-niladripradhans-projects.vercel.app';
    expect(isOriginAllowed(previewUrl, allowed)).toBe(true);
  });

  it('should allow all origins if * is in allowedOrigins', () => {
    const allowed = ['*'];
    expect(isOriginAllowed('https://any-domain.com', allowed)).toBe(true);
  });
});
