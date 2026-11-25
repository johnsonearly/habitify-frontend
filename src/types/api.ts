export interface ApiResponse<T> {

  success: boolean;

  message: string;

  data: T;
}

export interface Pagination {

  page: number;

  size: number;

  totalPages: number;

  totalElements: number;
}

export interface PaginatedResponse<T> {

  items: T[];

  pagination: Pagination;
}

export interface ApiError {

  status: number;

  message: string;

  timestamp: string;
}

/** Mirrors com.johnson.habit.response.SuccessResponse<T>. Most endpoints return this. */
export interface SuccessResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}
