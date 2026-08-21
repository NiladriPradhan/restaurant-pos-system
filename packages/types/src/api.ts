export interface FieldError {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors: FieldError[];
  timestamp: string;
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

/** @deprecated Prefer ApiErrorResponse — kept for transitional imports */
export type ApiError = ApiErrorResponse;

/** @deprecated Prefer PaginatedData — kept for transitional imports */
export type PaginatedResponse<T> = PaginatedData<T>;
