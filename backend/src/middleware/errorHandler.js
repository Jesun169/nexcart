import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
};

export const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid ${err.path}: ${err.value}`, 'INVALID_ID');
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = ApiError.badRequest('Validation failed', 'MONGO_VALIDATION', details);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    error = ApiError.conflict(`Duplicate value for ${field}`, 'DUPLICATE_KEY');
  }

  if (!(error instanceof ApiError)) {
    console.error('Unhandled error:', err);
    error = ApiError.internal(
      env.NODE_ENV === 'production' ? 'Internal server error' : err.message
    );
  }

  const response = {
    success: false,
    message: error.message,
    error: {
      code: error.code,
      ...(error.details ? { details: error.details } : {}),
    },
  };

  if (env.NODE_ENV === 'development') {
    response.error.stack = error.stack;
  }

  res.status(error.statusCode).json(response);
};