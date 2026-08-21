import type { Response } from 'express';
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  FieldError,
  PaginatedData,
  PaginationMeta,
} from '@restaurant-pos/types';

function timestamp(): string {
  return new Date().toISOString();
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Operation completed successfully.',
  statusCode = 200,
): Response {
  const body: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    timestamp: timestamp(),
  };

  return res.status(statusCode).json(body);
}

export function sendCreated<T>(
  res: Response,
  data: T,
  message = 'Resource created successfully.',
): Response {
  return sendSuccess(res, data, message, 201);
}

export function sendPaginated<T>(
  res: Response,
  items: T[],
  pagination: PaginationMeta,
  message = 'Records fetched successfully.',
): Response {
  const data: PaginatedData<T> = { items, pagination };
  return sendSuccess(res, data, message);
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  errors: FieldError[] = [],
): Response {
  const body: ApiErrorResponse = {
    success: false,
    message,
    errors,
    timestamp: timestamp(),
  };

  return res.status(statusCode).json(body);
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}
