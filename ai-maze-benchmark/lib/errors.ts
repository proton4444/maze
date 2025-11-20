/**
 * Custom error types for better error handling
 */

/**
 * Base error for API operations
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Error for OpenRouter API failures
 */
export class OpenRouterError extends ApiError {
  constructor(
    message: string,
    statusCode?: number,
    public modelId?: string
  ) {
    super(message, statusCode);
    this.name = 'OpenRouterError';
  }
}

/**
 * Error for maze validation failures
 */
export class MazeValidationError extends Error {
  constructor(
    message: string,
    public pathString?: string
  ) {
    super(message);
    this.name = 'MazeValidationError';
  }
}

/**
 * Type guard to check if error is ApiError
 */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

/**
 * Type guard to check if error is OpenRouterError
 */
export function isOpenRouterError(error: unknown): error is OpenRouterError {
  return error instanceof OpenRouterError;
}

/**
 * Extract error message safely from unknown error
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return 'An unknown error occurred';
}
