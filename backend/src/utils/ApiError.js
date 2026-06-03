/**
 * Custom API error for consistent HTTP responses.
 * @see docs/API_SPECIFICATION_v1.md
 */
export class ApiError extends Error {
  constructor(statusCode, message, errors = [], data = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [];
    this.data = data ?? (errors && !Array.isArray(errors) ? errors : null);
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
