const { ZodError } = require('zod');
const { env } = require('../config/env');

class AppError extends Error {
  constructor(statusCode, message, details = null, code = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;
  }
}

function notFoundHandler(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    details = err.errors.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  } else if (err.code === 'P2002') {
    statusCode = 409;
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'record';
    message = `A duplicate entry already exists for ${target}.`;
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested resource was not found';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference to a related resource';
  }

  if (statusCode >= 500 && env.NODE_ENV !== 'development') {
    message = 'Internal server error';
  }

  if (env.NODE_ENV === 'development' && statusCode >= 500) {
    console.error('[TalentGrid API Error]', err);
  }

  const payload = {
    success: false,
    message,
  };

  if (details) {
    payload.details = details;
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
