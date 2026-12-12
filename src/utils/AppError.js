import { STATUS } from "./statusCodes.js";

/**
 * Operational (expected) error: bad input, wrong credentials, missing record...
 * The error handler sends its message to the client. Anything that is NOT an
 * AppError is treated as a bug and returned as a generic 500.
 *
 * Usage: throw AppError.unauthorized("Invalid email or password");
 */
export default class AppError extends Error {
  constructor(message, statusCode = STATUS.INTERNAL, details) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details; // optional extra info, e.g. field errors
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(msg = "Bad request", details) { return new AppError(msg, STATUS.BAD_REQUEST, details); }
  static unauthorized(msg = "Not authorized") { return new AppError(msg, STATUS.UNAUTHORIZED); }
  static forbidden(msg = "Forbidden") { return new AppError(msg, STATUS.FORBIDDEN); }
  static notFound(msg = "Resource not found") { return new AppError(msg, STATUS.NOT_FOUND); }
  static conflict(msg = "Conflict") { return new AppError(msg, STATUS.CONFLICT); }
}
