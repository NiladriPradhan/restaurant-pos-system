/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../../src/services/audit-log.service.js', () => ({
  createAuditLog: vi.fn().mockResolvedValue({}),
}));

vi.mock('../../src/models/notification.model.js', () => ({
  Notification: {
    create: vi.fn().mockResolvedValue({}),
  },
}));

import * as orderService from '../../src/services/order.service.js';
import { Order } from '../../src/models/index.js';

const createMockQuery = (result: any) => {
  const p = Promise.resolve(result);
  (p as any).populate = () => p;
  (p as any).exec = () => p;
  return p as any;
};

describe('Kitchen Display System & Status Workflow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('validates step-by-step kitchen status transitions: NEW -> ACCEPTED -> PREPARING -> READY', async () => {
    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      orderNumber: 'ORD-1001',
      orderStatus: 'OPEN',
      kitchenStatus: 'NEW',
      cashier: '507f1f77bcf86cd799439012',
      save: vi.fn().mockResolvedValue(undefined),
    };

    vi.spyOn(Order, 'findById').mockImplementation(() => createMockQuery(mockOrder));

    // 1. Transition NEW -> ACCEPTED
    await orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'ACCEPTED');
    expect(mockOrder.kitchenStatus).toBe('ACCEPTED');

    // 2. Transition ACCEPTED -> PREPARING
    mockOrder.kitchenStatus = 'ACCEPTED';
    await orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'PREPARING');
    expect(mockOrder.kitchenStatus).toBe('PREPARING');

    // 3. Transition PREPARING -> READY
    mockOrder.kitchenStatus = 'PREPARING';
    await orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'READY');
    expect(mockOrder.kitchenStatus).toBe('READY');
  });

  it('rejects invalid kitchen status transitions with HTTP 400 Bad Request', async () => {
    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      orderNumber: 'ORD-1001',
      orderStatus: 'OPEN',
      kitchenStatus: 'NEW',
      save: vi.fn(),
    };

    vi.spyOn(Order, 'findById').mockImplementation(() => createMockQuery(mockOrder));

    // Cannot jump from NEW directly to READY
    await expect(
      orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'READY'),
    ).rejects.toThrow('Invalid kitchen status transition');

    // Cannot transition backwards from READY to NEW
    mockOrder.kitchenStatus = 'READY';
    await expect(
      orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'NEW'),
    ).rejects.toThrow('Invalid kitchen status transition');
  });

  it('rejects kitchen status updates for cancelled orders', async () => {
    const mockOrder = {
      _id: '507f1f77bcf86cd799439011',
      orderNumber: 'ORD-1001',
      orderStatus: 'CANCELLED',
      kitchenStatus: 'NEW',
      save: vi.fn(),
    };

    vi.spyOn(Order, 'findById').mockImplementation(() => createMockQuery(mockOrder));

    await expect(
      orderService.updateKitchenStatus('507f1f77bcf86cd799439011', 'ACCEPTED'),
    ).rejects.toThrow('Cannot update kitchen status of a cancelled or voided order');
  });
});
