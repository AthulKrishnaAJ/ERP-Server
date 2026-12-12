import AppError from "../utils/AppError.js";
import { STATUS } from "../utils/statusCodes.js";

// 404 for unknown routes – forwards to errorHandler
export const notFound = (req, res, next) =>
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));

// Convert known library errors into AppError so there is one response shape.
const normalize = (err) => {
  if (err instanceof AppError) return err;

  // Mongoose schema validation
  if (err.name === "ValidationError" && err.errors) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return AppError.badRequest(details[0]?.message || "Validation failed", details);
  }
  // Mongoose bad ObjectId / cast
  if (err.name === "CastError") return AppError.badRequest(`Invalid ${err.path}`);
  // Mongo duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "value";
    return AppError.conflict(`${field} already exists`);
  }
  // JWT
  if (err.name === "TokenExpiredError") return AppError.unauthorized("Token expired");
  if (err.name === "JsonWebTokenError") return AppError.unauthorized("Invalid token");
  // Malformed JSON body
  if (err.type === "entity.parse.failed") return AppError.badRequest("Malformed JSON body");

  return null; // unknown -> programmer error
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const known = normalize(err);

  if (!known) {
    console.error(err); // only log unexpected errors in full
    const isProd = process.env.NODE_ENV === "production";
    return res.status(STATUS.INTERNAL).json({
      success: false,
      message: isProd ? "Something went wrong" : err.message,
      ...(isProd ? {} : { stack: err.stack }),
    });
  }

  res.status(known.statusCode).json({
    success: false,
    message: known.message,
    ...(known.details ? { errors: known.details } : {}),
  });
};
