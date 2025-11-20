/**
 * Shared API utilities
 */

import { NextResponse } from 'next/server';
import { getErrorMessage, isApiError } from './errors';

// Re-export error utilities for convenience
export { getErrorMessage };

/**
 * Create error response with consistent format
 */
export function createErrorResponse(
  error: unknown,
  defaultMessage: string = 'An error occurred',
  defaultStatus: number = 500
) {
  const message = getErrorMessage(error);
  const status = isApiError(error) && error.statusCode ? error.statusCode : defaultStatus;

  console.error(`API Error (${status}):`, message, error);

  return NextResponse.json(
    {
      error: message,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

/**
 * Validate required fields in request body
 */
export function validateRequiredFields<T extends Record<string, unknown>>(
  body: T,
  requiredFields: (keyof T)[]
): { valid: true } | { valid: false; missing: string[] } {
  const missing = requiredFields.filter(field => !body[field]);

  if (missing.length > 0) {
    return { valid: false, missing: missing as string[] };
  }

  return { valid: true };
}
