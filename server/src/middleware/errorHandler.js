import ApiError from '../utils/ApiError.js';

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  const details = err.details || undefined;

  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }
  else if (err.code === 'P2002') {
    statusCode = 409;
    const target = Array.isArray(err.meta?.target)
      ? err.meta.target.join(', ')
      : err.meta?.target;
    message = `Duplicate value: ${target} already exists`;
  }
  else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }
  else if (
  err.code === 'P2003' ||
  err.code === '23001' ||
  err.message?.includes('23001') ||
  err.message?.includes('violates RESTRICT setting')
) {
    statusCode = 409;
    message =
      'Operation not allowed: related record does not exist, or other records depend on this one';
  }

  if (statusCode === 500) {
    console.error('Unexpected error:', err);
    message = 'Something went wrong on the server';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { errors: details }),
  });
};