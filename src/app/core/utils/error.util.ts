import { HttpErrorResponse } from '@angular/common/http';

/**
 * Extracts a user-friendly error message from an Angular HttpErrorResponse
 * or standard Error, honoring backend message contracts and field-level validation errors.
 */
export function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    if (error.error) {
      if (typeof error.error === 'string' && error.error.trim()) {
        return error.error;
      }

      if (typeof error.error === 'object') {
        const errObj = error.error as {
          message?: string;
          errors?: Record<string, string> | string[];
          error?: string;
        };

        if (
          errObj.message &&
          typeof errObj.message === 'string' &&
          errObj.message.trim()
        ) {
          return errObj.message;
        }

        if (errObj.errors) {
          if (Array.isArray(errObj.errors)) {
            const joined = errObj.errors.filter(Boolean).join('. ');
            if (joined) return joined;
          }
          if (typeof errObj.errors === 'object') {
            const values = Object.values(errObj.errors).filter(Boolean);
            if (values.length > 0) return values.join('. ');
          }
        }

        if (
          errObj.error &&
          typeof errObj.error === 'string' &&
          errObj.error.trim()
        ) {
          return errObj.error;
        }
      }
    }

    if (error.status === 0) {
      return 'Unable to connect to the server. Please verify the Spring Boot service is reachable.';
    }

    if (error.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.status === 404) {
      return 'The requested resource was not found.';
    }

    if (error.statusText && error.statusText !== 'OK') {
      return `Server error (${error.status}: ${error.statusText})`;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
